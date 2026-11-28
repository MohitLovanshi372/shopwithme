'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const demoProducts = require('../data/demo-products');

const state = {
  users: [],
  products: [],
  orders: [],
  seeded: false,
};

function newObjectIdString() {
  return new mongoose.Types.ObjectId().toString();
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function matchesFilter(doc, filter = {}) {
  for (const [key, cond] of Object.entries(filter)) {
    const val = key === '_id' ? String(doc._id) : doc[key];
    if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
      if ('$in' in cond) {
        const list = cond.$in.map(String);
        if (!list.includes(String(val))) return false;
      }
    } else if (key === '_id') {
      if (String(doc._id) !== String(cond)) return false;
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

class QueryChain {
  constructor(items, isSingle = false, includePassword = false) {
    this._items = items;
    this._isSingle = isSingle;
    this._includePassword = includePassword;
    this._sortFn = null;
    this._limitVal = null;
    this._isLean = false;
  }

  select(spec) {
    if (typeof spec === 'string' && spec.includes('+passwordHash')) {
      this._includePassword = true;
    }
    return this;
  }

  sort(spec) {
    if (spec && typeof spec === 'object') {
      const [[field, dir]] = Object.entries(spec);
      const factor = dir === -1 || dir === 'desc' ? -1 : 1;
      this._sortFn = (a, b) => {
        if (a[field] < b[field]) return -1 * factor;
        if (a[field] > b[field]) return 1 * factor;
        return 0;
      };
    }
    return this;
  }

  limit(n) {
    this._limitVal = n;
    return this;
  }

  lean() {
    this._isLean = true;
    return this;
  }

  _resolve() {
    let list = [...this._items];
    if (this._sortFn) list.sort(this._sortFn);
    if (typeof this._limitVal === 'number') list = list.slice(0, this._limitVal);
    const format = (doc) => {
      if (!doc) return null;
      if (this._isLean) {
        const copy = clone(doc);
        if (!this._includePassword) delete copy.passwordHash;
        return copy;
      }
      return doc;
    };
    return this._isSingle ? format(list[0] || null) : list.map(format);
  }

  then(onFulfilled, onRejected) {
    return Promise.resolve(this._resolve()).then(onFulfilled, onRejected);
  }
}

function makeUserDoc(raw) {
  const doc = {
    _id: String(raw._id || newObjectIdString()),
    get id() {
      return String(this._id);
    },
    name: raw.name,
    email: String(raw.email).toLowerCase().trim(),
    passwordHash: raw.passwordHash,
    role: raw.role || 'buyer',
    cart: Array.isArray(raw.cart)
      ? raw.cart.map((c) => ({ product: String(c.product), quantity: Number(c.quantity) }))
      : [],
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    async save() {
      this.updatedAt = new Date().toISOString();
      const idx = state.users.findIndex((u) => String(u._id) === String(this._id));
      if (idx !== -1) state.users[idx] = this;
      else state.users.push(this);
      return this;
    },
  };
  return doc;
}

function makeProductDoc(raw) {
  return {
    _id: String(raw._id || newObjectIdString()),
    get id() {
      return String(this._id);
    },
    name: raw.name,
    brand: raw.brand,
    category: raw.category,
    description: raw.description || '',
    price: Number(raw.price),
    mrp: Number(raw.mrp),
    stock: Number(raw.stock ?? 0),
    image: raw.image || '',
    active: raw.active !== undefined ? Boolean(raw.active) : true,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function makeOrderDoc(raw) {
  return {
    _id: String(raw._id || newObjectIdString()),
    get id() {
      return String(this._id);
    },
    user: String(raw.user),
    items: Array.isArray(raw.items) ? clone(raw.items) : [],
    mrpTotal: Number(raw.mrpTotal || raw.total || 0),
    productDiscount: Number(raw.productDiscount || 0),
    subtotal: Number(raw.subtotal || raw.total || 0),
    total: Number(raw.total),
    couponDiscount: Number(raw.couponDiscount || 0),
    delivery: raw.delivery ? clone(raw.delivery) : {
      recipientName: '',
      phone: '',
      address: '',
      cityPin: '',
      paymentMethod: 'UPI / Instant Pay (Demo)'
    },
    status: raw.status || 'demo',
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

function ensureSeeded() {
  if (state.seeded) return;
  state.seeded = true;

  // Seed default Buyer and Admin accounts for immediate demo login
  const buyerHash = bcrypt.hashSync('BuyerPassword2026!', 10);
  const adminHash = bcrypt.hashSync('AdminPassword2026!', 10);

  state.users.push(
    makeUserDoc({
      name: 'Demo Buyer',
      email: 'buyer@shopwithme.demo',
      passwordHash: buyerHash,
      role: 'buyer',
      cart: [],
    }),
    makeUserDoc({
      name: 'Mohit Lovanshi (Admin)',
      email: 'admin@shopwithme.demo',
      passwordHash: adminHash,
      role: 'admin',
      cart: [],
    })
  );

  // Seed all 124 demo products in reverse order so createdAt sort(-1) keeps the 6 photo products first
  const now = Date.now();
  demoProducts.forEach((item, index) => {
    state.products.push(
      makeProductDoc({
        ...item,
        active: true,
        createdAt: new Date(now - index * 1000).toISOString(),
      })
    );
  });
}

function resetMemoryDb() {
  state.users = [];
  state.products = [];
  state.orders = [];
  state.seeded = true;
}

function createHybridModel(mongooseModel, collectionKey, docFactory) {
  const isMongoReady = () => mongoose.connection.readyState === 1;

  return new Proxy(mongooseModel, {
    get(target, prop) {
      if (isMongoReady()) {
        const val = target[prop];
        return typeof val === 'function' ? val.bind(target) : val;
      }

      ensureSeeded();
      const col = state[collectionKey];

      if (prop === 'countDocuments') {
        return async (filter = {}) => col.filter((d) => matchesFilter(d, filter)).length;
      }
      if (prop === 'exists') {
        return async (filter = {}) => {
          const found = col.find((d) => matchesFilter(d, filter));
          return found ? { _id: found._id } : null;
        };
      }
      if (prop === 'find') {
        return (filter = {}) => new QueryChain(col.filter((d) => matchesFilter(d, filter)), false);
      }
      if (prop === 'findOne') {
        return (filter = {}) => new QueryChain(col.filter((d) => matchesFilter(d, filter)), true);
      }
      if (prop === 'findById') {
        return (id) => new QueryChain(col.filter((d) => String(d._id) === String(id)), true);
      }
      if (prop === 'create') {
        return async (data) => {
          if (collectionKey === 'users') {
            const exists = col.find((u) => u.email === String(data.email).toLowerCase().trim());
            if (exists) {
              const err = new Error('Duplicate email');
              err.code = 11000;
              throw err;
            }
          }
          const doc = docFactory(data);
          col.push(doc);
          return doc;
        };
      }
      if (prop === 'findOneAndUpdate') {
        return async (filter = {}, update = {}, options = {}) => {
          let doc = col.find((d) => matchesFilter(d, filter));
          if (!doc) {
            if (options.upsert) {
              const base = { ...filter, ...(update.$set || {}), ...(update.$setOnInsert || {}) };
              doc = docFactory(base);
              col.push(doc);
              return doc;
            }
            return null;
          }
          if (update.$set) {
            Object.assign(doc, update.$set);
          }
          doc.updatedAt = new Date().toISOString();
          return doc;
        };
      }
      if (prop === 'updateOne') {
        return async (filter = {}, update = {}) => {
          const doc = col.find((d) => matchesFilter(d, filter));
          if (doc && update.$set) {
            Object.assign(doc, update.$set);
            return { modifiedCount: 1 };
          }
          return { modifiedCount: 0 };
        };
      }
      if (prop === 'bulkWrite') {
        return async (ops = []) => {
          let upsertedCount = 0;
          for (const op of ops) {
            if (op.updateOne) {
              const { filter, update, upsert } = op.updateOne;
              const existing = col.find((d) => matchesFilter(d, filter));
              if (!existing && upsert) {
                const doc = docFactory({ ...filter, ...(update.$setOnInsert || {}), ...(update.$set || {}) });
                col.push(doc);
                upsertedCount++;
              } else if (existing && update.$set) {
                Object.assign(existing, update.$set);
              }
            }
          }
          return { upsertedCount };
        };
      }

      const fallback = target[prop];
      return typeof fallback === 'function' ? fallback.bind(target) : fallback;
    },
  });
}

module.exports = {
  createHybridModel,
  makeUserDoc,
  makeProductDoc,
  makeOrderDoc,
  ensureSeeded,
  resetMemoryDb,
};
