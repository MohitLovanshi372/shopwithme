'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');
const MEDIA_DIR = path.resolve(process.env.PRODUCT_IMAGE_DIR || path.join(__dirname, '..', 'uploads'));
const FILE_PATTERN = /^p-[a-f0-9]{32}\.webp$/;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

function mediaPath(name) {
  if (!FILE_PATTERN.test(name || '')) return null;
  return path.join(MEDIA_DIR, name);
}
async function storeProductImage(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
    const e = Error('Image must be less than 3 MB.'); e.status = 413; throw e;
  }
  let processed;
  try {
    const converter = sharp(bytes, { limitInputPixels: 24000000, failOn: 'error' });
    const metadata = await converter.metadata();
    if (!['jpeg', 'png', 'webp'].includes(metadata.format) ||
        !metadata.width || !metadata.height || metadata.width < 80 || metadata.height < 80)
      throw Error('Unsupported image dimensions or format.');
    processed = await converter.rotate().resize(900, 900, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78, effort: 4 }).toBuffer();
  } catch (_) {
    const error = Error('Upload a valid JPEG, PNG or WebP image (at least 80×80).');
    error.status = 400; throw error;
  }
  const filename = 'p-' + crypto.randomBytes(16).toString('hex') + '.webp';
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.writeFile(mediaPath(filename), processed, { flag: 'wx', mode: 0o644 });
  return 'uploads/' + filename;
}
function isApprovedOpenFoodFactsImage(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && u.hostname === 'images.openfoodfacts.org' &&
      !u.port && !u.username && !u.password && !u.hash && !u.search;
  } catch (_) { return false; }
}
async function downloadImage(url, fetchImpl = fetch) {
  if (!isApprovedOpenFoodFactsImage(url)) throw Error('Image host is not approved.');
  const response = await fetchImpl(url, {
    headers: { 'User-Agent': 'ShopWithMe/1.0 (OpenFoodFacts importer; contact set by store owner)' },
    redirect: 'error', signal: AbortSignal.timeout(12000)
  });
  if (!response.ok || !response.body) throw Error('Source image unavailable.');
  const length = Number(response.headers.get('content-length') || 0);
  if (length > MAX_IMAGE_BYTES) throw Error('Source image exceeds 3 MB.');
  const chunks = [];
  let total = 0;
  for await (const chunk of response.body) {
    const b = Buffer.from(chunk); total += b.length;
    if (total > MAX_IMAGE_BYTES) throw Error('Source image exceeds 3 MB.');
    chunks.push(b);
  }
  return storeProductImage(Buffer.concat(chunks));
}
module.exports = {
  MEDIA_DIR, FILE_PATTERN, MAX_IMAGE_BYTES, mediaPath,
  storeProductImage, isApprovedOpenFoodFactsImage, downloadImage
};
