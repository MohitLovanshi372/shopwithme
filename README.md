# ShopWithMe — Phase 2 development branch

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
