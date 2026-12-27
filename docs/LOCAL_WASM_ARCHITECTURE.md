# Grow With Us — Local SQLite WASM architecture

## Implemented
- GitHub Pages serves the static site; there is no separately deployed application server or hosted database.
- SQL.js runs SQLite in the browser through WebAssembly. The database file is persisted in IndexedDB on that browser/device.
- Local SQLite stores user accounts, the seeded product catalog, guest/account carts, profile details, orders and order items.
- Product search/category filters, product details, cart quantity/removal, checkout summary, order placement, order history and profile updates read/write the local database.
- Dashboard and profile include SQLite backup download and backup restore controls.
- A service worker caches the same-origin app shell and local JavaScript modules.

## Important limitations
- Each browser/device has its own independent database. Visitors and devices do not share data or inventory.
- The first visit needs internet access to fetch the SQL.js JavaScript/WASM runtime from cdnjs. The service worker caches same-origin assets; it does not cache the cross-origin CDN runtime. Offline use after the first load depends on browser cache and storage availability.
- This is a local demo, not a secure multi-user commerce backend. Browser code and local data can be changed by the device owner. A role stored in a local DB cannot establish trusted admin authorization.
- No real payment gateway, card processing, UPI collection, email verification, password reset, delivery integration or cross-device synchronization is provided. Checkout payment choices are demo labels only. Never enter real card numbers, CVV or UPI credentials.
- Admin product management is intentionally not represented as secure: without a trusted server, any visitor controlling their browser can alter local data. Product catalogue edits are therefore not exposed as a privileged admin feature.
- Static syntax checks have been run on the updated JavaScript files. A full interactive browser checkout test has not been run in this environment.
