const mongoose = require('mongoose');
const localImages = new Set([
  '',
  '19784636_1200_A.jpg',
  'download.jpeg',
  'Screenshot_2025_1128_194841.png',
  'Screenshot_2025_1128_195235.png',
  'Screenshot_2025_1128_200458.png',
  'Screenshot_2025_1128_201134.png',
  'flagship-smartphone.jpg',
  'ultrabook-laptop.jpg',
  'running-sneakers.jpg',
  'chronograph-watch.jpg'
]);
const validImageUrl = img =>
  typeof img === 'string' &&
  img.length <= 300 &&
  (localImages.has(img) || /^https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9_-]+(\?[a-zA-Z0-9_=&%-]+)?$/.test(img));
const { CATEGORY_LABELS } = require('../catalog');
const categories = new Set(Object.keys(CATEGORY_LABELS).filter(c => c !== 'all'));
const productFields = new Set(['name', 'brand', 'category', 'description', 'price', 'mrp', 'stock', 'image']);
const clean = v => typeof v === 'string' ? v.trim() : '';
const idValid = v => typeof v === 'string' && mongoose.isObjectIdOrHexString(v);
const validQuantity = v => Number.isSafeInteger(v) && v >= 1 && v <= 99;
function productInput(i) {
  if (!i || typeof i !== 'object' || Array.isArray(i) || Object.keys(i).some(k => !productFields.has(k))) return null;
  const name = clean(i.name), brand = clean(i.brand), description = clean(i.description);
  const { category, price, mrp, stock } = i;
  const image = i.image === undefined ? '' : clean(i.image);
  if (name.length < 2 || name.length > 80 || !brand || brand.length > 60 ||
      !categories.has(category) || description.length > 500 || !validImageUrl(image) ||
      !Number.isSafeInteger(price) || price < 1 || price > 10000000 ||
      !Number.isSafeInteger(mrp) || mrp < price || mrp > 10000000 ||
      !Number.isSafeInteger(stock) || stock < 0 || stock > 100000) return null;
  return { name, brand, category, description, image, price, mrp, stock };
}
const validEmail = i => typeof i === 'string' && i.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i);
const validPassword = i => typeof i === 'string' && i.length >= 6 && Buffer.byteLength(i, 'utf8') <= 72;
module.exports = { clean, idValid, validQuantity, productInput, validEmail, validPassword };
