# #155 Full E-Commerce Store — Advanced

A complete demo e-commerce storefront that runs fully offline in the browser.
Part of the 280-project roadmap (152 done, then 48 Advanced #153–200, 50
Cybersecurity, 30 AI).

**Built by MITHAIGHAR TOUFIQ**

## Honest label

This is a **demo store**. No real payment gateway is connected, no money is
charged, and no order is shipped. The UI says this clearly in the demo strip,
the checkout, and the order confirmation. All data lives in one browser's
`localStorage`.

## How to run

Double-click `index.html`. No server, no build step, no internet needed.
Files: `index.html` + `style.css` + `script.js` + this `README.md`.

## Features

- **Catalog** — 24 seeded products across 6 categories (Electronics, Home,
  Fashion, Fitness, Books, Grocery), prices in INR with MRP and discount %,
  SVG product visuals (zero external images), stock indicators.
- **Discovery** — live search, category filter, max-price range slider,
  wishlist-only toggle, sorting (price low/high, rating, name).
- **Product detail** — modal with description, stock, rating (SVG stars),
  reviews list, and add-your-own review with validation.
- **Cart** — slide-in drawer, quantity +/-, remove, per-line totals,
  stock-capped quantities.
- **Coupons** — `TOUSI10` (10% off, max Rs.2,000), `WELCOME15` (15% off
  above Rs.999, max Rs.3,000), `FREESHIP` (free delivery). Invalid and
  below-minimum codes are rejected with a message.
- **Money math** — subtotal, coupon discount, 18% GST on the discounted
  amount, delivery Rs.99 (free at Rs.999+ after discount or with FREESHIP),
  grand total. All amounts formatted in Indian numbering.
- **Checkout** — validated form: name, 10-digit Indian mobile, address,
  city, 6-digit PIN, payment method (COD / UPI demo / Card demo).
- **Orders** — placing an order decrements stock, clears the cart, generates
  an order ID, and stores full order history (My Orders).
- **Wishlist** — heart toggle on every card, persisted, filterable.
- **Admin** — add new products (name, price, stock, category, description)
  with validation; they appear in the catalog immediately.
- **Persistence** — products, cart, wishlist, orders and coupon survive
  reload via `localStorage`, with safe fallback if storage is unavailable
  or corrupted.
- **Safety** — all user text is HTML-escaped before rendering (XSS-safe);
  zero emojis anywhere, icons are inline SVG only.

## Architecture

- Single state object (`products`, `cart`, `wishlist`, `orders`, `coupon`)
  loaded from / saved to `localStorage` under one versioned key.
- Pure money logic in `cartTotals()` so coupon/GST/delivery math is testable
  without the DOM; `window.Store` exposes the core API for automated tests.
- Rendering is template-string based with event delegation for all dynamic
  buttons (add, wishlist, view, quantity, remove, close).

## Limits

- One browser only: no accounts, no multi-device sync, no real inventory.
- Payment methods are labels only; a production store needs a backend,
  a payment gateway (e.g. Razorpay/UPI), and server-side stock control.
- Product visuals are category SVG icons, not photographs.
