# Grow With Us — High-Level Design (HLD)

## Purpose
Static gym equipment and supplement storefront with no separately deployed backend or hosted database. GitHub Pages serves the app; JavaScript and SQLite/WASM execute inside each browser.

## Architecture
```mermaid
flowchart TD
 U[Customer / Local Admin] --> UI[HTML + CSS pages]
 UI --> JS[Browser JavaScript]
 JS --> AUTH[Local authentication]
 JS --> SHOP[Catalog / Cart / Orders / Profile]
 AUTH --> DB[SQLite via WebAssembly]
 SHOP --> DB
 DB --> IDB[(IndexedDB database bytes)]
 SW[Service Worker cache] --> UI
 SW --> JS
 JS --> CDN[SQL.js runtime CDN on first load]
```

## Components
- Presentation: home, products, product detail, cart, checkout, login, register, dashboard, orders, profile and local admin.
- Data layer: js/db.js initializes SQL.js, creates/migrates schema, seeds products, and persists database exports in IndexedDB.
- Auth: js/auth.js uses Web Crypto PBKDF2-SHA-256 with per-user salt; sessionStorage holds the active browser session.
- Commerce: products.js, product.js, cart-store.js, cart.js and checkout.js.
- Account: dashboard.js renders profile/order summaries and local backup/restore controls.
- Admin: admin.js supports local product CRUD after a device-local role promotion.
- Offline: service worker caches app shell. SQL.js/WASM is fetched from CDN on first use unless already cached.

## Data model
users (local account, unique email, password hash/salt, role); products (catalog and stock); cart_items (guest/user owner key, product and quantity); orders (order code, user, total, status, delivery address and demo payment label); order_items (purchase-time product snapshot); profiles (optional profile fields).

## Main flows
1. Register: validate → salted PBKDF2 hash → insert local user.
2. Login: lookup → derive and compare hash → create session.
3. Browse: query catalog → search/filter/sort → add to cart.
4. Checkout: validate address and stock → create order and item snapshots → decrement stock → clear user cart in a SQLite batch.
5. Admin: user explicitly enables local admin on current browser → add/edit/delete product rows.
6. Backup: export SQLite database to file; restore replaces current browser database.

## Deployment and boundaries
GitHub Pages hosts static files only. IndexedDB is scoped to the site's browser origin and browser profile; each device/user has a separate database. Clearing site data may erase records; download backups regularly. HTTPS is required for service workers and Web Crypto.

## Security and limitations
Prototype/demo only. Browser storage and code are user-modifiable; local admin is not a trusted security boundary. No shared inventory, cross-device sync, server-side authorization, email verification, password reset, real payment gateway/confirmation, shipping integration or card handling. Never store card number or CVV.

## Manual acceptance checks
Register/login; reject duplicate email and wrong password; search/filter/sort; view/add products; adjust/remove cart; verify totals; place order and check stock decrement/cart clear/order history; update profile; local-admin CRUD; backup and restore; reload offline after first online load. External fonts/images may remain unavailable offline.
