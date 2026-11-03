const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { validEmail, validPassword } = require('../lib/validation');
async function main() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !validEmail(ADMIN_EMAIL) || !validPassword(ADMIN_PASSWORD)) throw Error('Set MONGODB_URI, ADMIN_EMAIL and a strong ADMIN_PASSWORD of 12–72 UTF-8 bytes.');
  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.findOneAndUpdate({ email }, { $set: { name: 'ShopWithMe Admin', passwordHash, role: 'admin' } }, { upsert: true, runValidators: true, setDefaultsOnInsert: true });
  console.log('Admin account configured:', email);
}
main().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
