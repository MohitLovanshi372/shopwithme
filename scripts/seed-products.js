/** Idempotent demo-data seed. Does not change existing admin edits. */
'use strict';
const mongoose = require('mongoose');
const Product = require('../models/Product');
const products = require('../data/demo-products');

async function seedProducts(ProductModel = Product) {
  const operations = products.map(p => ({
    updateOne: {
      filter: { name: p.name, brand: p.brand },
      update: { $setOnInsert: { ...p, active: true } },
      upsert: true
    }
  }));
  // Existing listings are preserved; only missing examples are inserted.
  const result = await ProductModel.bulkWrite(operations, { ordered: true });
  return { count: products.length, inserted: result.upsertedCount };
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI.');
  await mongoose.connect(process.env.MONGODB_URI);
  const result = await seedProducts();
  console.log('Demo products in seed:', result.count, 'newly inserted:', result.inserted);
}

if (require.main === module) {
  main().catch(err => { console.error(err.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
}
module.exports = { seedProducts };
