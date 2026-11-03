# ShopWithMe Phase 9 — Admin Photo Upload & Real Product Data

This feature branch extends the Phase 8 premium 2D buyer storefront, separate admin console, 244 demo products, inventory-aware checkout and price graph. **No real supplier inventory is inferred from public product listings.**

## Upload product photos (Admin only)

1. Start with configured MongoDB and session settings, sign in at `/admin`.
2. Select **Products & Stock** → **Add product** or **Edit**.
3. Pick JPEG, PNG or WebP (up to 3 MB), click **Upload & use image**.
4. The backend validates image bytes (not just file extension), rejects oversized/corrupt files, rotates/resizes safely to at most 900×900 and stores an optimized, opaque-name WebP image. The product form shows a preview.
5. Save the product. The image appears on buyer product cards and on its detail screen.
6. Buyer/customer accounts cannot upload or import images. Uploaded file URLs use a restricted `/uploads/p-<32hex>.webp` form; arbitrary paths and uploaded scripts cannot be served.

**Permissions:** Only upload photographs that the seller owns or is authorized to use. Do not copy images from other e-commerce sites without the owner's permission.

**Storage limitation:** Photos are kept under `uploads/`, or the directory in `PRODUCT_IMAGE_DIR`. This directory is gitignored. Production deployment needs durable shared storage, backups, retention policies and preferably S3/Cloudinary or equivalent; ephemeral hosting may lose image files on redeploy. Previously uploaded files are not automatically garbage-collected when unused.

## Import a real grocery product with its packaging photo (Admin only)

1. In admin Products & Stock, find **Import a grocery item using its barcode**.
2. Enter an 8–14 digit barcode (documentation example: `3017620422003`) and click **Find product**.
3. ShopWithMe performs a **server-side lookup** against the Open Food Facts product API. A preview displays name, brand, package description, original source link and an approved source photo.
4. Admin must enter **their own selling price, MRP and actual verified stock**. Public databases do not supply your shop's inventory, sale price or permission to sell.
5. Click **Import product into my catalog**. Server fetches the image only from `images.openfoodfacts.org` (no arbitrary URLs), validates it, stores it locally as WebP, and records the product in MongoDB with its barcode and source attribution.
6. The buyer detail page shows the source link and the image license. Duplicate barcodes are blocked.

**Licensing:** Open Food Facts data has ODbL/DbCL terms; contributed photographs use CC BY-SA. Attribute Open Food Facts contributors, respect share-alike and database reuse obligations, and independently review trademarks and permission for commercial product imagery. See https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/ . The integration uses a supported legacy API v2 read endpoint for barcode lookup; the source recommends v3 for newer integrations. Set an identifying `OPENFOODFACTS_USER_AGENT` containing your own contact details in deployment; respect API rate limits.

**Scope:** This imports **grocery products by barcode**, not Amazon/Flipkart listings, prices or vendor stock. It requires Open Food Facts to have a photo and valid product name/brand. It may not find every barcode. Additional supplier catalog integrations need legitimate vendor authorization or licensed feeds.

## Validation and deployment

- `npm install` installs `multer` and `sharp` (Node.js 20+).
- `npm test` requires a **disposable test MongoDB** with `NODE_ENV=test`; CI workflow runs with a MongoDB service.
- Tests cover valid and invalid uploads, CSRF and admin role enforcement, safe image paths, media processing and source import (mocked remote API), attribution and duplicates.
- Do not treat this feature branch as deployed or live until merged, database setup completed and real browser tests performed.

---

## Phase 8 foundation: premium e-commerce prototype

**Branch:** `phase8-expanded-store-checkout-delivery` (based on Phase 6/7). This branch extends the separate buyer/admin site and the day-wise price graph.

## New catalog: 244 sample products
- Preserves the existing 124 listings and adds **120 new demo listings**: 8 in each of 15 categories.
- Each item has an illustrative price, MRP, category, description and stock. Only the original 6 photographic listings have actual local photos; the other products use category illustration placeholders.
- Product API now returns up to 400 active listings instead of silently truncating at 200.
- Run `npm run seed` with configured MongoDB to insert missing products. This command uses upserts and **does not overwrite existing admin edits**.
- No manufacturer affiliation, verified product availability or live market prices are implied.

## Buyer checkout and stock
- Buyers can browse without login, but cart/order/checkout requires buyer login.
- New checkout form validates delivery name, phone, address, city, state and **6-digit Indian PIN**.
- Delivery quote: ₹59 below ₹999 after coupon; free for ₹999+ payable product subtotal. No courier serviceability or estimated arrival is promised.
- Checkout totals are calculated **from database prices**, not supplied amounts.
- Stock is checked and decremented with MongoDB conditional updates before order creation, preventing a single item being oversold by racing requests.
- Checkout requests carry a unique token; retrying the same token reuses the stored order rather than charging/ordering twice.
- Orders store item snapshots, buyer address, payment state, delivery stage and stage change history.
- **Prototype caveat:** Multi-item stock reservation uses compensating writes; production needs MongoDB replica-set transactions, durable reservation expiration/cancellation, reconciliation and operational monitoring before accepting money. Abandoned pending gateway orders can still hold stock; do not deploy this for live sales without fixing this limitation.

## UPI / QR gateway
- `GET /api/payments/config` reports whether Razorpay Checkout is configured.
- Optional credentials `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` (server-side). **Never commit secrets.** Begin with test-mode credentials and complete legitimate merchant onboarding before considering live mode.
- Only a verified merchant should configure live credentials. Live keys are **disabled by default** unless `ENABLE_LIVE_PAYMENTS=true` is explicitly set.
- Server creates a Razorpay order; buyer opens official Razorpay Standard Checkout with UPI Intent on supported mobile devices or eligible desktop QR scanning.
- Server validates checkout HMAC signature **and** independently fetches payment status from Razorpay, requiring `captured`, the expected order id, INR currency and exact amount.
- Signed `payment.captured` webhook at `/api/payments/webhook` uses raw-body HMAC `RAZORPAY_WEBHOOK_SECRET`, with idempotent updates. Configure this webhook in the Razorpay dashboard.
- No fake QR, no manually entered UPI collect ID, no accepting screenshots as payment proof. UPI Collect is deprecated.
- When unconfigured, online checkout is disabled; **Demo** and **COD simulation** do not collect money or create real shipments.

## Orders / delivery
- Buyer order page shows placed / awaiting payment / packed / shipped / delivered stages, order amount, destination city/PIN and courier reference if provided.
- Admin sees buyer orders and can advance **Placed → Packed → Shipped → Delivered**. For `shipped` the admin must supply an **actual** courier name and tracking/AWB reference. Online orders cannot dispatch before captured payment verification.
- **No courier is automatically booked**. Live shipping / courier tracking sync requires separate Shiprocket or carrier integration, a legitimate courier account and further testing. Manually marked `delivered` reflects staff input, not carrier-confirmed delivery.

## Run / test
1. Configure `.env` with MongoDB connection, strong session secret and your own administrator credentials, following `.env.example`.
2. `npm install`; `npm run seed`; `npm run create-admin`; `npm run dev` for env loading, or `npm start` when environment variables already exist.
3. Buyer: `http://localhost:3000/`; admin: `http://localhost:3000/admin`.
4. `npm test` in a **disposable** MongoDB database with `NODE_ENV=test`; tests drop their test database.
5. Review security, payment refunds, returns, taxes/GST, shipping serviceability, privacy policies, admin audit logs, accessible mobile UI and production merchant verification before a genuine launch.

---

## Earlier Phase 7: Day-wise Price History

This branch adds a buyer-visible price-history graph to the separated buyer/admin experience from Phase 6. It does not modify `main` and is intended to be reviewed as a PR against Phase 6.

## How it works

- Every newly created admin product records its initial selling price and creation timestamp.
- When an admin **actually changes the selling price**, the server atomically records the previous price, new price and timestamp in the Product MongoDB document.
- Changes to stock, MRP, description and other fields **without a selling-price change** do not create history entries.
- The history is bounded to the most recent 180 entries per product. There is no claim of having old market prices.
- The read-only endpoint `GET /api/products/:id/price-history` returns the product's recorded events (up to 180), current price and `Asia/Kolkata` timezone. Inactive or non-existent products return 404.
- Buyers and guests can see the graph in the product details page. The graph has 7-, 30- and 90-day views, prices plotted by day in IST and a timestamped table of raises and drops.
- Days between real recorded events carry forward the last recorded price. **Days before the first event never receive fabricated history**.
- For previously seeded sample products, the graph remains empty until the first recorded admin price update. Seed data are illustrative, not verified live price feeds.

## Test and local setup

1. Configure MongoDB and a strong `SESSION_SECRET` from `.env.example` (and admin setup separately).
2. Run `npm install` and `npm test` with `NODE_ENV=test` and a disposable `MONGODB_URI`; CI handles this with a MongoDB service.
3. Run `npm run seed` to populate products in your configured database, then `npm start` / `npm run dev`.
4. Create/edit a product in `/admin`, modify its selling price, and open the same product details from `/`. The graph shows only recorded updates and their day-wise changes.

## Limitations

This is ShopWithMe's own recorded listing-price history, **not** real Amazon/Flipkart price tracking. No past data is invented, no scheduled external product scraping occurs, and chart values are only as reliable as the administrator's recorded price edits. This is still a demo shop with no real payment/shipping integration.

---
## Phase 6 buyer and admin foundation

This branch fixes mixed buyer/admin UI by separating the two role-based interfaces. It extends the existing 124-product demo and protects privileged APIs on the server.

## Buyer website — `/`

Visitors can browse the homepage, 15 product categories, search/filter/sort, 124 sample listings and product details **without logging in**. Clicking wishlist/cart/order/account actions prompts buyer login or signup. Buyer registration always creates the `buyer` role. Signed-in buyers can add to their MongoDB-backed cart, manage wishlist on the current device, place **demo-only** orders, see their own demo orders and access sample support.

## Administrator website — `/admin`

The admin has a **separate HTML page, CSS, JavaScript and navigation**. Only pre-provisioned administrator accounts can access the dashboard data. Admin features include live MongoDB counts, product creation/editing/deactivation, category inventory search, and **read-only** views of the latest 50 demo orders and 50 registered accounts. Admin accounts cannot call buyer-only cart or order-history endpoints. Buyer accounts cannot call admin APIs.

**Never select Admin during buyer signup:** that option is deliberately unavailable. Provision an admin using `.env` with `ADMIN_EMAIL`, `ADMIN_PASSWORD` and MongoDB connection, then `npm run create-admin`. Remove bootstrap credentials from `.env` after setup. Do not commit credentials or use demo passwords.

## Running locally

1. Install Node.js 20+ and MongoDB and configure `.env` using `.env.example` (`MONGODB_URI`, strong `SESSION_SECRET`).
2. Run `npm install`, `npm run seed`, then `npm start` (or `npm run dev` to load `.env`).
3. Open `http://localhost:3000/` to browse as guest or buyer; open `http://localhost:3000/admin` for the admin login.

Buyer/admin are separated in the UI **and** API. Admin page source and styles are public static assets; all privileged data is delivered only after a role-checked API request. No real payments, shipping, order fulfillment or production-grade inventory reservation are provided. A real browser/device visual pass and accessibility audit are still required.

## GitHub

Phase 6 development branch: `phase6-separate-buyer-admin-portals`; base: `main`. PR should remain a draft until CI and UI review are complete.

---
## Phase 5 catalog foundation

This branch adds **40 new sample products** to the previous catalog of 84, for **124 example listings across 15 categories**, preserving the original six photographed listings and all prior sample entries.

### What's new

- 40 distinct example listings across mobiles, laptops, electronics, fashion, footwear, watches, accessories, home, beauty, books, toys, sports, groceries, gaming and other items.
- Each new item includes a name, sample brand, illustrative price, MRP, quantity, category and description.
- No images were invented or borrowed for new listings; the existing category-specific illustration placeholders remain available.
- The existing storefront filters, product details, sorting and 16-item **Show more** pagination already support the expanded catalog.
- Tests now verify 124 total items, 40 new listings, all categories, pricing and duplicate prevention, plus repeatable MongoDB seeding.

### Add the 40 items to your running site

The code is committed, but it **does not automatically change an existing MongoDB database**. After checking out this branch and configuring `.env`, run:

```bash
npm install
npm run seed
npm start
```

`npm run seed` inserts missing catalog entries based on the name-and-brand pair; it does not overwrite existing prices or stock. If the earlier 84 items were already seeded with matching names and brands, the command should insert only the missing 40. This is a demo: listing prices and inventory are **illustrative**, not verified real offers.

### Git workflow

Branch: `phase5-add-40-more-demo-products`, based on `phase4-expanded-demo-catalog`. Changes are proposed through a draft PR and are not merged into `main`.

---
## Phase 4 — 84 item foundation (previous branch)

This branch extends the Phase 3 storefront with **84 sample products across 15 categories**, keeping the original six photo-backed entries. It does not change the repository's `main` branch.

## Add the sample products to your database

Run this from the project folder with a working MongoDB connection:

```bash
npm install
# Configure .env from .env.example with MONGODB_URI and SESSION_SECRET
npm run seed
npm start
```

The catalog lives in `data/demo-products.js`. `npm run seed` inserts missing demo entries into the MongoDB database specified by `MONGODB_URI`. **Committing files does not automatically populate your running database**; re-run the seed command for an existing installation. Repeat runs do not overwrite records matched by exact name and brand. Existing records are intentionally preserved.

### Categories

Mobiles, Laptops, Electronics, Fashion, Footwear, Watches, Accessories, Home & Living, Beauty & Care, Books & Stationery, Toys & Games, Sports & Fitness, Groceries, Gaming and Other.

### Catalog UX

- The website shows 16 products initially, with a **Show more products** button to browse the rest.
- Category chips and administrator category options are generated from shared catalog labels.
- Product search, price filtering, stock filtering, sorting and details work across the expanded catalog.
- New demo products use relevant category placeholders when no product photo exists; original product photos remain unchanged.
- Prices, brands, product descriptions and stock quantities for the newly added sample entries are illustrative, **not real offers or verified inventory**.
- Product CRUD remains admin-only; these are demo products, not a live e-commerce marketplace.

### Automated checks

`tests/demo-products.test.js` checks category counts, duplicate names, validation, filter behavior, correct images, and idempotent MongoDB seeding. GitHub Actions runs the whole test suite with a MongoDB service.

### Remaining work

Replace placeholders with licensed product images and accurate catalog data before any real launch; support product image uploads securely, server-side pagination for large catalogs, real seller inventory and legitimate checkout before accepting real orders.

---
## Phase 3 foundation

Phase 3 builds on the Phase 2 development branch without modifying main. It upgrades the premium homepage, catalog discovery and adds a dedicated in-app product detail screen.

## New shopping experience

- Desktop header search and mobile catalog search; searches name, brand, category and description.
- Category chips: All, Watches, Electronics, Fashion, Accessories and Other.
- Price ranges: under ₹500; ₹500–2,000; ₹2,001–10,000; above ₹10,000.
- In-stock only filter plus sort by Featured, Price low/high, Name A–Z and Biggest discount.
- Results count, reset filters and search empty state.
- Dedicated product details screen with photo, description, brand, prices, discount, stock, wishlist, cart and related products.
- Skeleton loading during catalog loading, lazy-loaded product images and reduced-motion support.
- Server static allowlist updated for the pure catalog.js module. Unit tests and CI added.

## Phase 3 QA checklist

1. Search from desktop header and in-page field, including mixed case and empty results.
2. Combine keyword + category + price + stock filters; reset and verify defaults.
3. Check inclusive boundary values ₹499, ₹500, ₹2,000, ₹2,001, ₹10,000 and ₹10,001.
4. Compare all sort modes with manual ordering and ensure the list is not mutated.
5. Open products and related products, use cart/wishlist, return to shop.
6. Verify skeletons appear on API loads and disappear on success or error.
7. Test 320, 375, 430, 768, 1024, 1440 CSS pixel widths, no horizontal scroll.
8. Check keyboard navigation, Escape behavior for More menu and dark mode.

Note: Product details is an in-app screen, not a standalone deep-link URL yet. Live payment, stock reservation and delivery remain unimplemented. Browser screenshots/end-to-end UI tests are still recommended.

---
## Phase 2 backend foundation

ShopWithMe is a responsive e-commerce **demo** built with HTML, CSS, vanilla JavaScript, Node.js/Express and MongoDB. The Phase 2 branch builds on Phase 1, without modifying the original `main` branch.

## Responsive experience

| Screen | Layout |
|---|---|
| Small phones (320–360px) | One product per row, five-button bottom navigation |
| Phones (361–560px) | Two-column product grid, bottom navigation with **More** menu |
| Tablets (561–800px) | Two-column product grid, scrollable top navigation |
| Smaller laptops (801–1100px) | Three-column grid |
| Large desktops (1101px+) | Four-column product grid with generous spacing |

The mobile bottom bar includes Shop, Wishlist, Cart, Orders and More. More opens Support, Profile and Admin (for administrators). The menu closes on Escape or navigation. Additional UI improvements include a hero CTA, improved product cards, accessible focus states, light/dark themes, responsive admin dashboard and reduced-motion support.

## Local installation

1. Install Node.js 20+ and a MongoDB instance (local or Atlas).
2. Copy `.env.example` to `.env`. Set a valid `MONGODB_URI` and your own unique random `SESSION_SECRET` of at least 32 characters. Do not commit secrets.
3. Install dependencies, optionally seed demo items, then start:

~~~bash
npm install
npm run seed
npm start
~~~

Open http://localhost:3000. Alternatively, use `npm run dev` to load `.env` automatically. For admin dashboard setup, place `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (12–72 UTF-8 bytes) in `.env`, run `npm run create-admin`, then remove those bootstrap values from the file. Public signup only creates buyers.

## Features

- Authenticated account creation and sign-in with bcrypt password hashes, server-backed sessions and CSRF checks.
- Product listing and admin-only product create/update/soft-delete APIs with validated input.
- User-specific MongoDB cart that persists across sign-ins.
- Admin dashboard showing registered users, products and demo-order counts.
- Wishlist stored locally on each device for the signed-in account.
- Demo checkout that records a receipt but **does not** charge money, reserve stock or schedule delivery.

## Testing

~~~bash
npm test
~~~

Integration tests require `NODE_ENV=test`, a disposable `MONGODB_URI`, and `SESSION_SECRET`. GitHub Actions provisions a MongoDB service and runs tests. Browser-based visual QA must still be completed manually.

Suggested viewport checks: 320×640, 375×812, 430×932, 768×1024, 1024×768, 1366×768 and 1920×1080. Verify there is no horizontal overflow; nav and admin More access work; cards, search, product edits, cart and checkout remain usable. Test both light and dark mode.

## REST API

| Path | Method | Permission |
|---|---|---|
| /api/auth/csrf | GET | Public |
| /api/auth/register | POST | Public; buyer only |
| /api/auth/login | POST | Public |
| /api/auth/logout | POST | Session |
| /api/auth/me | GET | Public (may be null) |
| /api/products | GET | Public |
| /api/products | POST | Admin |
| /api/products/:id | PUT, DELETE | Admin |
| /api/cart | GET | Signed in |
| /api/cart/:id | PUT, DELETE | Signed in |
| /api/cart/demo-checkout | POST | Signed in; demo only |
| /api/orders | GET | Signed in; own orders |
| /api/admin/stats | GET | Admin |

Mutating requests use the `X-CSRF-Token` header from `/api/auth/csrf` (or the refreshed token returned upon authentication).

## Security and rollout notes

HTTPS is required in production; set `TRUST_PROXY=1` only behind a trusted reverse proxy. Sessions are stored in MongoDB, and server routes restrict access to public assets. Keep credentials outside the repository. Rate limiting is currently process-local; for multi-instance deployments use a shared store.

**Not production-ready:** email verification, password reset, API pagination, stock reservations, transaction-safe checkout, payment integration, formal accessibility audit, and full browser/device testing are not yet implemented. Do not collect real customer details or payments in this demo.
