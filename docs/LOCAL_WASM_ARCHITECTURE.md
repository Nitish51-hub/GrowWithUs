# Local WASM architecture

GitHub Pages hosts static files only. SQLite runs in each browser via SQL.js (SQLite compiled to WebAssembly). The database bytes persist in that browser's IndexedDB. No application server or hosted database is used.

Each device has its own separate users, products, carts and orders. Data does not synchronize between devices. Clearing browser storage can erase it; export backups regularly.

Authentication derives password hashes with PBKDF2-SHA-256 and stores them in the local SQLite database. This is a learning/demo setup, not production-grade centralized authentication. Browser data and code can be modified by the device owner. Do not store payment details or secrets. Real payments, trusted admin privileges, shared inventory and cross-device accounts require a trusted backend.

The SQLite WASM runtime is fetched from cdnjs on first use. GitHub Pages serves the app; no API server is deployed.