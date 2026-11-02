const mongoose = require('mongoose');
const Product = require('../models/Product');
const catalog = [
  { name: 'Smart Watch', brand: 'Firebolt', category: 'watch', price: 1999, mrp: 2499, stock: 25, image: 'Screenshot_2025_1128_194841.png' },
  { name: 'Wireless Earbuds', brand: 'Boat', category: 'accessories', price: 1499, mrp: 1999, stock: 30, image: 'Screenshot_2025_1128_195235.png' },
  { name: 'Fashion T-Shirt', brand: 'Puma', category: 'fashion', price: 699, mrp: 999, stock: 40, image: '19784636_1200_A.jpg' },
  { name: 'Keyboard', brand: 'HP', category: 'electronics', price: 499, mrp: 799, stock: 20, image: 'download.jpeg' },
  { name: 'Mobile Cover', brand: 'Spigen', category: 'accessories', price: 299, mrp: 499, stock: 60, image: 'Screenshot_2025_1128_200458.png' },
  { name: 'ASUS Gaming V16 Laptop', brand: 'ASUS', category: 'electronics', price: 77999, mrp: 86499, stock: 6, image: 'Screenshot_2025_1128_201134.png' }
];
async function main() {
  if (!process.env.MONGODB_URI) throw Error('Set MONGODB_URI');
  await mongoose.connect(process.env.MONGODB_URI);
  for (const p of catalog) await Product.updateOne({ name: p.name, brand: p.brand }, { $setOnInsert: { ...p, description: '', active: true } }, { upsert: true });
  console.log('Seeded original products if absent.');
}
main().catch(err => { console.error(err.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
