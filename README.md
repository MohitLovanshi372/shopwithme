# ShopWithMe — Phase 1

An improved responsive **e-commerce demo** using HTML, CSS, vanilla JavaScript and Node.js/Express.

> **Important:** This is a demo, not a live marketplace. The display-name login is **not authentication**, seller mode is **not an authorized account**, there is **no database**, and checkout does **not** process payments or arrange shipping. Do not enter real payment or sensitive personal information.

## Quick start

Requires Node.js 18+ and npm.

~~~bash
npm install
npm test
npm start
~~~

Visit http://localhost:3000 and enter a display name. Use Buyer mode to try cart/wishlist or Seller mode to preview product uploads. You can also run npm run dev.

## Phase 1 changes

- Responsive product grid, navigation and screens for mobile, tablet and desktop.
- Wishlist screen with add/remove and move-to-cart actions.
- Quantity increment/decrement, item removal, live item counts, cart summary.
- One product catalog for price consistency; correct derived percent-off labels.
- Coupon **SHOP50 = fixed ₹50 off**, capped at the subtotal. No negative orders.
- Checkout form validation and clear **demo-only** order receipts; no misleading paid/shipped status.
- Safe DOM methods (textContent/createElement) instead of interpolating untrusted input into innerHTML.
- Strict allowlist for publicly served assets; CSP, nosniff and clickjacking/referrer headers.
- More accessible labels, focus rings and navigation indicators.
- Added automated unit tests for cart/coupon calculations and HTTP security headers.

## Manual QA checklist

- [ ] Login as buyer, navigate across all six tabs, end session and log in again.
- [ ] Search by name/brand/category, and search for an absent product.
- [ ] Add a product to wishlist; remove it; move it to cart; ensure both counters update.
- [ ] Add a cart item twice, increase/decrease quantity, remove and verify totals.
- [ ] Apply SHOP50, unknown coupon and empty cart; ensure payable never goes below zero.
- [ ] Enter invalid and then valid delivery fields; place a **demo** order and verify cart clears.
- [ ] Login as seller; add a new product with normal name and a name containing HTML characters to check text safety.
- [ ] Check mobile widths (320px / 375px / 768px) and desktop (1280px); switch dark mode.
- [ ] Check /server.js and /package.json return HTTP 404.

## Phase 2+ backlog

Real authentication and server-side roles, product APIs, database persistence, inventory, order lifecycle, payment provider sandbox, and browser end-to-end tests. No cart/wishlist/order state survives refresh in Phase 1. Contact/address fields are validated for the demo but not transmitted or saved. Images are still bundled as originally uploaded and should be optimized later.
