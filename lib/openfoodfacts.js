'use strict';
const { isApprovedOpenFoodFactsImage } = require('./product-media');
const BARCODE = /^[0-9]{8,14}$/;
const PRODUCT_API = 'https://world.openfoodfacts.org';
const clean = value => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
async function lookupBarcode(barcode, fetchImpl = fetch) {
  if (typeof barcode !== 'string' || !BARCODE.test(barcode)) {
    const error = Error('Enter an 8–14 digit barcode.'); error.status = 400; throw error;
  }
  const url = PRODUCT_API + '/api/v2/product/' + barcode +
    '.json?fields=code,product_name,product_name_en,brands,generic_name,quantity,image_front_url,image_url';
  let response;
  try {
    response = await fetchImpl(url, {
      headers: { 'User-Agent': process.env.OPENFOODFACTS_USER_AGENT || 'ShopWithMe-ProductImporter/1.0 (admin barcode lookup)' },
      redirect: 'error', signal: AbortSignal.timeout(10000)
    });
  } catch (_) {
    const e = Error('Product source is temporarily unavailable.'); e.status = 502; throw e;
  }
  if (!response.ok) {
    const e = Error('Product source returned an error.'); e.status = 502; throw e;
  }
  const data = await response.json();
  if (data.status !== 1 || !data.product) {
    const e = Error('No verified listing was found for this barcode.'); e.status = 404; throw e;
  }
  const p = data.product;
  const name = clean(p.product_name_en || p.product_name).slice(0, 80);
  const brand = clean(p.brands).split(',')[0].slice(0, 60);
  const imageUrl = p.image_front_url || p.image_url;
  if (name.length < 2 || !brand || !isApprovedOpenFoodFactsImage(imageUrl)) {
    const e = Error('This source listing lacks a name, brand or approved front photo.'); e.status = 422; throw e;
  }
  const generic = clean(p.generic_name), quantity = clean(p.quantity);
  const description = [generic, quantity].filter(Boolean).join(' · ').slice(0, 430);
  return {
    barcode, name, brand, category: 'grocery', description: description || 'Grocery product listed by Open Food Facts contributors.',
    imageUrl, sourceUrl: PRODUCT_API + '/product/' + barcode,
    imageCredit: 'Open Food Facts contributors',
    imageLicense: 'CC BY-SA 4.0'
  };
}
module.exports = { BARCODE, lookupBarcode };
