"use strict";
/* #155 Full E-Commerce Store — Advanced. Demo store, local data only.
   Built by MITHAIGHAR TOUFIQ */
var LS_KEY = "tousi155-store-v1";
var GST_RATE = 0.18, DELIVERY_FEE = 99, FREE_DELIVERY_ABOVE = 999;
var COUPONS = {
  "TOUSI10":   { type: "percent", value: 10, cap: 2000, min: 0,    label: "10% off applied (max Rs.2,000)" },
  "WELCOME15": { type: "percent", value: 15, cap: 3000, min: 999,  label: "15% off applied (max Rs.3,000)" },
  "FREESHIP":  { type: "ship",    value: 0,  cap: 0,    min: 0,    label: "Free delivery applied" }
};
var CATEGORIES = ["Electronics", "Home", "Fashion", "Fitness", "Books", "Grocery"];
var PALETTES = ["#dcebe2", "#f7e3c3", "#e6ddf2", "#f6d9d4", "#d9e6f2", "#e9efd3"];

function seedProducts() {
  var raw = [
    ["Wireless Earbuds Pro", "Electronics", 2499, 3999, 42, 4.5, "Bluetooth 5.3 earbuds, 36-hour case, IPX5 splash proof."],
    ["Smart Watch Series 7", "Electronics", 5999, 9999, 25, 4.6, "AMOLED display, SpO2 + heart-rate tracking, 10-day battery."],
    ["Mechanical Keyboard RGB", "Electronics", 3499, 5499, 18, 4.7, "Hot-swap switches, aluminium frame, wired + 2.4GHz."],
    ["4K Action Camera", "Electronics", 12999, 19999, 9, 4.4, "4K60 video, dual screen, waterproof to 10 metres."],
    ["Noise-Cancel Headphones", "Electronics", 7999, 12999, 14, 4.8, "Hybrid ANC, 60-hour battery, multipoint Bluetooth."],
    ["Ceramic Dinner Set (16 pc)", "Home", 1899, 2999, 30, 4.3, "Glazed stoneware for four, microwave and dishwasher safe."],
    ["LED Desk Lamp", "Home", 999, 1699, 55, 4.4, "Three colour temperatures, USB charging port, foldable arm."],
    ["Cotton Bedsheet King", "Home", 1299, 2199, 38, 4.2, "300 TC long-staple cotton with two pillow covers."],
    ["Air Fryer 5.5L", "Home", 6499, 10999, 12, 4.6, "8 presets, shake reminder, non-stick basket."],
    ["Running Shoes AirFlex", "Fashion", 2999, 4999, 27, 4.5, "Breathable knit upper, EVA foam sole, 240 g per shoe."],
    ["Denim Jacket Classic", "Fashion", 2199, 3599, 20, 4.3, "12 oz denim, regular fit, metal buttons."],
    ["Leather Wallet RFID", "Fashion", 899, 1499, 64, 4.6, "Full-grain leather, RFID shield, 8 card slots."],
    ["Sunglasses Polarized", "Fashion", 1199, 2499, 33, 4.1, "UV400 polarized lenses, acetate frame, hard case included."],
    ["Yoga Mat 6mm Pro", "Fitness", 799, 1399, 48, 4.5, "Anti-skid TPE, alignment lines, carry strap included."],
    ["Adjustable Dumbbell 24kg", "Fitness", 8999, 13999, 7, 4.7, "5-in-1 dial adjustment from 2.5 to 24 kg."],
    ["Resistance Bands Set", "Fitness", 549, 999, 80, 4.4, "Five latex bands, door anchor and handles included."],
    ["Atomic Habits (Paperback)", "Books", 499, 799, 120, 4.8, "James Clear on building good habits and breaking bad ones."],
    ["The Psychology of Money", "Books", 399, 599, 95, 4.7, "Morgan Housel, 19 short stories on wealth and behaviour."],
    ["Data Structures in JS", "Books", 749, 1199, 40, 4.5, "Arrays to graphs with worked JavaScript examples."],
    ["Organic Honey 500g", "Grocery", 349, 499, 70, 4.6, "Raw multiflora honey, lab-tested, no added sugar."],
    ["Basmati Rice 5kg", "Grocery", 649, 849, 52, 4.4, "Aged extra-long grain basmati, resealable pack."],
    ["Cold-Pressed Coconut Oil 1L", "Grocery", 429, 599, 44, 4.5, "Wood-pressed from sun-dried copra, no additives."],
    ["Almonds Premium 500g", "Grocery", 599, 899, 36, 4.6, "California almonds, vacuum packed for freshness."],
    ["Bluetooth Speaker Boom", "Electronics", 1999, 3299, 22, 4.3, "20W stereo, 18-hour playtime, IPX7 waterproof."]
  ];
  return raw.map(function (r, i) {
    return { id: "p" + (i + 1), name: r[0], category: r[1], price: r[2], mrp: r[3],
      stock: r[4], rating: r[5], desc: r[6], hue: i % PALETTES.length,
      reviews: [{ name: "Verified Buyer", rating: Math.round(r[5]), text: "Good quality for the price. Delivery was quick." }] };
  });
}

var state = load() || { products: seedProducts(), cart: {}, wishlist: [], orders: [], coupon: null, orderSeq: 1000 };
function load() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    var s = JSON.parse(raw);
    if (!s || !Array.isArray(s.products) || !s.cart) return null;
    return s;
  } catch (e) { return null; }
}
function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {} }

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
  return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
function productById(id) { return state.products.filter(function (p) { return p.id === id; })[0] || null; }
function avgRating(p) {
  if (!p.reviews || !p.reviews.length) return p.rating;
  var sum = p.reviews.reduce(function (a, r) { return a + r.rating; }, 0);
  return Math.round(((p.rating + sum / p.reviews.length) / 2) * 10) / 10;
}
function starSvg(filled) {
  return '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="' + (filled ? "#e8a33d" : "#d8d2c2") + '"/></svg>';
}
function starsHtml(p) {
  var r = avgRating(p), full = Math.round(r), out = "";
  for (var i = 1; i <= 5; i++) out += starSvg(i <= full);
  return '<span class="stars" role="img" aria-label="Rated ' + r + ' out of 5">' + out +
    ' <span class="n">' + r.toFixed(1) + " (" + (p.reviews ? p.reviews.length : 0) + " reviews)</span></span>";
}
function heartSvg(on) {
  return '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.7-10-9.3C.4 8.6 2.3 5 5.8 5c2 0 3.4 1.1 4.2 2.4h4C14.8 6.1 16.2 5 18.2 5c3.5 0 5.4 3.6 3.8 6.7C19.5 16.3 12 21 12 21z" transform="scale(0.92) translate(1,0)" fill="' + (on ? "#b3261e" : "none") + '" stroke="' + (on ? "#b3261e" : "#9aa39d") + '" stroke-width="1.8"/></svg>';
}
function visualSvg(p) {
  var icons = {
    "Electronics": '<rect x="18" y="30" width="64" height="42" rx="7" fill="#0e4d3c"/><rect x="25" y="37" width="50" height="28" rx="4" fill="#f6efe3"/><path d="M38 82h24" stroke="#0e4d3c" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="51" r="7" fill="#e8a33d"/>',
    "Home": '<path d="M22 52L50 26l28 26" fill="none" stroke="#0e4d3c" stroke-width="7" stroke-linecap="round"/><rect x="31" y="50" width="38" height="30" rx="4" fill="#0e4d3c"/><rect x="44" y="62" width="12" height="18" fill="#e8a33d"/>',
    "Fashion": '<path d="M36 26l14 8 14-8 12 14-10 6v34H34V46l-10-6z" fill="#0e4d3c"/><path d="M42 30a8 8 0 0 0 16 0" fill="none" stroke="#e8a33d" stroke-width="5"/>',
    "Fitness": '<rect x="14" y="40" width="10" height="24" rx="3" fill="#0e4d3c"/><rect x="76" y="40" width="10" height="24" rx="3" fill="#0e4d3c"/><rect x="26" y="34" width="9" height="36" rx="3" fill="#14624e"/><rect x="65" y="34" width="9" height="36" rx="3" fill="#14624e"/><rect x="35" y="48" width="30" height="8" fill="#e8a33d"/>',
    "Books": '<path d="M28 24h34a8 8 0 0 1 8 8v48H36a8 8 0 0 1-8-8z" fill="#0e4d3c"/><path d="M28 72a8 8 0 0 1 8-8h34" fill="none" stroke="#f6efe3" stroke-width="5"/><rect x="38" y="36" width="22" height="5" rx="2" fill="#e8a33d"/><rect x="38" y="47" width="16" height="5" rx="2" fill="#f6efe3"/>',
    "Grocery": '<path d="M26 34h48l-5 40a6 6 0 0 1-6 5H37a6 6 0 0 1-6-5z" fill="#0e4d3c"/><path d="M38 34a12 12 0 0 1 24 0" fill="none" stroke="#e8a33d" stroke-width="6"/><circle cx="42" cy="56" r="5" fill="#f6efe3"/><circle cx="58" cy="56" r="5" fill="#e8a33d"/>'
  };
  return '<svg viewBox="0 0 100 100" aria-hidden="true">' + (icons[p.category] || icons.Electronics) + "</svg>";
}

/* ---------- catalog ---------- */
function filteredProducts() {
  var q = $("search").value.trim().toLowerCase();
  var cat = $("category").value;
  var max = Number($("priceRange").value);
  var wishOnly = $("wishOnly").checked;
  var list = state.products.filter(function (p) {
    if (cat !== "All" && p.category !== cat) return false;
    if (p.price > max) return false;
    if (wishOnly && state.wishlist.indexOf(p.id) === -1) return false;
    if (q && (p.name + " " + p.category + " " + p.desc).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  var sort = $("sort").value;
  if (sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
  else if (sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
  else if (sort === "rating") list.sort(function (a, b) { return avgRating(b) - avgRating(a); });
  else if (sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
  return list;
}
function renderGrid() {
  var list = filteredProducts();
  $("resultInfo").textContent = "Showing " + list.length + " of " + state.products.length + " products";
  $("emptyState").hidden = list.length > 0;
  $("grid").innerHTML = list.map(function (p) {
    var off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
    var wished = state.wishlist.indexOf(p.id) !== -1;
    return '<article class="card" data-id="' + p.id + '">' +
      '<div class="visual" style="background:' + PALETTES[p.hue % PALETTES.length] + '">' +
      '<span class="cat-tag">' + esc(p.category) + "</span>" +
      '<button class="wish-btn' + (wished ? " on" : "") + '" data-wish="' + p.id + '" type="button" aria-label="Toggle wishlist for ' + esc(p.name) + '">' + heartSvg(wished) + "</button>" +
      visualSvg(p) + "</div>" +
      '<div class="card-body"><h3 data-view="' + p.id + '">' + esc(p.name) + "</h3>" + starsHtml(p) +
      '<p class="desc">' + esc(p.desc) + "</p>" +
      '<div class="price-row"><span class="price">' + inr(p.price) + "</span>" +
      (off ? '<span class="mrp">' + inr(p.mrp) + '</span><span class="off">' + off + "% off</span>" : "") + "</div>" +
      '<span class="stock' + (p.stock <= 5 ? " low" : "") + '">' +
      (p.stock === 0 ? "Out of stock" : p.stock <= 5 ? "Only " + p.stock + " left" : "In stock (" + p.stock + ")") + "</span>" +
      '<div class="card-actions"><button class="add-btn" data-add="' + p.id + '" type="button"' +
      (p.stock === 0 ? " disabled" : "") + ">" + (p.stock === 0 ? "Out of Stock" : "Add to Cart") + "</button>" +
      '<button class="view-btn" data-view="' + p.id + '" type="button">View</button></div></div></article>';
  }).join("");
}
function renderBadges() {
  var count = Object.keys(state.cart).reduce(function (a, id) { return a + state.cart[id]; }, 0);
  $("cartCount").textContent = count;
  $("wishCount").textContent = state.wishlist.length;
  $("statProducts").textContent = state.products.length;
  $("statOrders").textContent = state.orders.length;
}

/* ---------- cart ---------- */
function addToCart(id, qty) {
  var p = productById(id);
  if (!p) return { ok: false, error: "Product not found." };
  qty = qty || 1;
  var next = (state.cart[id] || 0) + qty;
  if (next > p.stock) return { ok: false, error: "Only " + p.stock + " in stock for " + p.name + "." };
  if (next <= 0) delete state.cart[id]; else state.cart[id] = next;
  save(); renderCart(); renderBadges();
  return { ok: true };
}
function setQty(id, qty) {
  var p = productById(id);
  if (!p) return { ok: false, error: "Product not found." };
  if (qty <= 0) { delete state.cart[id]; }
  else if (qty > p.stock) { return { ok: false, error: "Only " + p.stock + " in stock." }; }
  else state.cart[id] = qty;
  save(); renderCart(); renderBadges();
  return { ok: true };
}
function cartTotals() {
  var subtotal = 0, items = 0;
  Object.keys(state.cart).forEach(function (id) {
    var p = productById(id);
    if (p) { subtotal += p.price * state.cart[id]; items += state.cart[id]; }
  });
  var discount = 0, freeShip = false, c = state.coupon ? COUPONS[state.coupon] : null;
  if (c && subtotal >= c.min) {
    if (c.type === "percent") discount = Math.min(Math.round(subtotal * c.value / 100), c.cap);
    if (c.type === "ship") freeShip = true;
  }
  var taxable = subtotal - discount;
  var gst = Math.round(taxable * GST_RATE);
  var delivery = items === 0 ? 0 : (freeShip || taxable >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE);
  return { items: items, subtotal: subtotal, discount: discount, gst: gst,
    delivery: delivery, total: taxable + gst + delivery };
}
function applyCoupon(code) {
  code = String(code || "").trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a coupon code first." };
  var c = COUPONS[code];
  if (!c) return { ok: false, error: "Invalid coupon code." };
  var subtotal = cartTotals().subtotal;
  if (subtotal < c.min) return { ok: false, error: code + " needs a subtotal of at least " + inr(c.min) + "." };
  state.coupon = code; save(); renderCart();
  return { ok: true, message: c.label };
}
function renderCart() {
  var ids = Object.keys(state.cart);
  if (!ids.length) {
    $("cartItems").innerHTML = '<p class="muted">Your cart is empty. Add something from the catalog.</p>';
  } else {
    $("cartItems").innerHTML = ids.map(function (id) {
      var p = productById(id); if (!p) return "";
      return '<div class="cart-item"><div class="thumb" style="background:' + PALETTES[p.hue % PALETTES.length] + '">' + visualSvg(p) + "</div>" +
        "<div><h4>" + esc(p.name) + "</h4><span class=\"muted\">" + inr(p.price) + " each</span>" +
        '<div class="qty"><button data-dec="' + id + '" type="button" aria-label="Decrease quantity">-</button><span>' + state.cart[id] +
        '</span><button data-inc="' + id + '" type="button" aria-label="Increase quantity">+</button></div>' +
        '<button class="remove" data-remove="' + id + '" type="button">Remove</button></div>' +
        '<span class="line-total">' + inr(p.price * state.cart[id]) + "</span></div>";
    }).join("");
  }
  var t = cartTotals();
  $("tSubtotal").textContent = inr(t.subtotal);
  $("tDiscount").textContent = "-" + inr(t.discount);
  $("tGst").textContent = inr(t.gst);
  $("tDelivery").textContent = t.items && t.delivery === 0 ? "FREE" : inr(t.delivery);
  $("tTotal").textContent = inr(t.total);
  $("btnCheckout").disabled = t.items === 0;
  if (state.coupon) $("couponInput").value = state.coupon;
}

/* ---------- wishlist / detail / reviews ---------- */
function toggleWish(id) {
  var i = state.wishlist.indexOf(id);
  if (i === -1) state.wishlist.push(id); else state.wishlist.splice(i, 1);
  save(); renderBadges(); renderGrid();
  return state.wishlist.indexOf(id) !== -1;
}
function openProduct(id) {
  var p = productById(id); if (!p) return;
  var wished = state.wishlist.indexOf(id) !== -1;
  $("productDetail").innerHTML =
    '<div class="detail-visual" style="background:' + PALETTES[p.hue % PALETTES.length] + '">' + visualSvg(p) + "</div>" +
    "<h3>" + esc(p.name) + "</h3>" + starsHtml(p) +
    '<p class="desc" style="margin:8px 0">' + esc(p.desc) + "</p>" +
    '<div class="price-row"><span class="price">' + inr(p.price) + '</span><span class="mrp">' + inr(p.mrp) + "</span></div>" +
    '<p class="stock' + (p.stock <= 5 ? " low" : "") + '">' + (p.stock === 0 ? "Out of stock" : "In stock: " + p.stock) + " · Category: " + esc(p.category) + "</p>" +
    '<div class="card-actions"><button class="add-btn" data-add="' + p.id + '" type="button"' + (p.stock === 0 ? " disabled" : "") + ">Add to Cart</button>" +
    '<button class="view-btn" data-wish="' + p.id + '" type="button">' + (wished ? "Remove from Wishlist" : "Add to Wishlist") + "</button></div>" +
    "<h4 style=\"margin:18px 0 4px;color:var(--green)\">Reviews</h4>" +
    '<div id="reviewList">' + (p.reviews.length ? p.reviews.map(reviewHtml).join("") : '<p class="muted">No reviews yet.</p>') + "</div>" +
    '<form id="reviewForm"><label>Your name <input id="rvName" type="text"></label>' +
    '<label>Rating <select id="rvRating"><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Average</option><option value="2">2 - Poor</option><option value="1">1 - Bad</option></select></label>' +
    '<label>Review <textarea id="rvText" rows="2"></textarea></label>' +
    '<p id="rvError" class="msg error" role="alert"></p>' +
    '<button class="big-btn" type="submit">Add Review</button></form>';
  show("productOverlay");
  $("reviewForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var res = addReview(id, $("rvName").value, Number($("rvRating").value), $("rvText").value);
    if (!res.ok) { $("rvError").textContent = res.error; return; }
    openProduct(id); renderGrid();
  });
}
function reviewHtml(r) {
  var s = ""; for (var i = 1; i <= 5; i++) s += starSvg(i <= r.rating);
  return '<div class="review"><b>' + esc(r.name) + '</b> <span class="stars">' + s + "</span><br>" + esc(r.text) + "</div>";
}
function addReview(id, name, rating, text) {
  var p = productById(id);
  if (!p) return { ok: false, error: "Product not found." };
  if (!String(name || "").trim()) return { ok: false, error: "Enter your name." };
  if (!String(text || "").trim()) return { ok: false, error: "Write a short review." };
  if (!(rating >= 1 && rating <= 5)) return { ok: false, error: "Rating must be 1 to 5." };
  p.reviews.push({ name: String(name).trim(), rating: rating, text: String(text).trim() });
  save();
  return { ok: true };
}

/* ---------- checkout / orders ---------- */
function validateCheckout(d) {
  if (!d.name || d.name.trim().length < 3) return "Enter your full name (at least 3 characters).";
  if (!/^[6-9]\d{9}$/.test(d.phone || "")) return "Enter a valid 10-digit Indian mobile number.";
  if (!d.address || d.address.trim().length < 10) return "Enter your full address (at least 10 characters).";
  if (!d.city || !d.city.trim()) return "Enter your city.";
  if (!/^\d{6}$/.test(d.pin || "")) return "Enter a valid 6-digit PIN code.";
  if (!d.payment) return "Select a payment method.";
  return null;
}
function placeOrder(d) {
  var t = cartTotals();
  if (t.items === 0) return { ok: false, error: "Your cart is empty." };
  var err = validateCheckout(d);
  if (err) return { ok: false, error: err };
  var lines = Object.keys(state.cart).map(function (id) {
    var p = productById(id);
    return { id: id, name: p.name, price: p.price, qty: state.cart[id] };
  });
  for (var i = 0; i < lines.length; i++) {
    var p = productById(lines[i].id);
    if (lines[i].qty > p.stock) return { ok: false, error: "Not enough stock for " + p.name + "." };
  }
  lines.forEach(function (l) { productById(l.id).stock -= l.qty; });
  state.orderSeq += 1;
  var order = { id: "ORD-" + state.orderSeq, date: new Date().toISOString(),
    customer: { name: d.name.trim(), phone: d.phone, city: d.city.trim(), pin: d.pin },
    payment: d.payment, lines: lines, totals: t, coupon: state.coupon, status: "Placed (demo)" };
  state.orders.unshift(order);
  state.cart = {}; state.coupon = null;
  save(); renderCart(); renderBadges(); renderGrid();
  return { ok: true, order: order };
}
function renderOrders() {
  if (!state.orders.length) {
    $("ordersList").innerHTML = '<p class="muted">No orders yet. Place your first demo order from the cart.</p>';
    return;
  }
  $("ordersList").innerHTML = state.orders.map(function (o) {
    return '<div class="order-card"><h4>' + o.id + ' <span class="status">' + esc(o.status) + "</span></h4>" +
      '<span class="muted">' + new Date(o.date).toLocaleString("en-IN") + " · " + esc(o.customer.name) + ", " +
      esc(o.customer.city) + " " + esc(o.customer.pin) + " · " + esc(o.payment) +
      (o.coupon ? " · Coupon " + esc(o.coupon) : "") + "</span><ul>" +
      o.lines.map(function (l) { return "<li>" + esc(l.name) + " x " + l.qty + " — " + inr(l.price * l.qty) + "</li>"; }).join("") +
      "</ul><b>Total paid (demo): " + inr(o.totals.total) + "</b></div>";
  }).join("");
}

/* ---------- admin ---------- */
function addProduct(d) {
  if (!d.name || d.name.trim().length < 3) return { ok: false, error: "Product name needs at least 3 characters." };
  if (!(Number(d.price) > 0)) return { ok: false, error: "Price must be more than Rs.0." };
  if (!(Number(d.stock) >= 0)) return { ok: false, error: "Stock cannot be negative." };
  if (CATEGORIES.indexOf(d.category) === -1) return { ok: false, error: "Pick a valid category." };
  var p = { id: "p" + Date.now(), name: d.name.trim(), category: d.category,
    price: Math.round(Number(d.price)), mrp: Math.round(Number(d.price) * 1.4),
    stock: Math.round(Number(d.stock)), rating: 4.0, desc: (d.desc || "Added from the admin panel.").trim(),
    hue: state.products.length % PALETTES.length, reviews: [] };
  state.products.unshift(p);
  save(); renderGrid(); renderBadges();
  return { ok: true, product: p };
}

/* ---------- wiring ---------- */
function show(id) { $(id).hidden = false; }
function hide(id) { $(id).hidden = true; }
function init() {
  var catSel = $("category");
  CATEGORIES.forEach(function (c) {
    var o = document.createElement("option"); o.value = c; o.textContent = c; catSel.appendChild(o);
  });
  ["search", "category", "sort", "wishOnly"].forEach(function (id) {
    $(id).addEventListener("input", renderGrid);
    $(id).addEventListener("change", renderGrid);
  });
  $("priceRange").addEventListener("input", function () {
    $("priceLabel").textContent = inr(Number(this.value)); renderGrid();
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-add],[data-wish],[data-view],[data-close],[data-inc],[data-dec],[data-remove]");
    if (!t) return;
    if (t.dataset.close) hide(t.dataset.close);
    if (t.dataset.add) {
      var r = addToCart(t.dataset.add, 1);
      if (!r.ok) alert(r.error); else { show("cartOverlay"); }
    }
    if (t.dataset.wish) { toggleWish(t.dataset.wish); if (!$("productOverlay").hidden) openProduct(t.dataset.wish); }
    if (t.dataset.view) openProduct(t.dataset.view);
    if (t.dataset.inc) { var ri = setQty(t.dataset.inc, (state.cart[t.dataset.inc] || 0) + 1); if (!ri.ok) alert(ri.error); }
    if (t.dataset.dec) setQty(t.dataset.dec, (state.cart[t.dataset.dec] || 0) - 1);
    if (t.dataset.remove) setQty(t.dataset.remove, 0);
  });
  document.querySelectorAll(".overlay").forEach(function (ov) {
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.hidden = true; });
  });
  $("btnCart").addEventListener("click", function () { renderCart(); show("cartOverlay"); });
  $("btnWishlist").addEventListener("click", function () {
    $("wishOnly").checked = true; renderGrid();
    document.querySelector(".toolbar").scrollIntoView({ behavior: "smooth" });
  });
  $("btnOrders").addEventListener("click", function () { renderOrders(); show("ordersOverlay"); });
  $("btnAdmin").addEventListener("click", function () { show("adminOverlay"); });
  $("applyCoupon").addEventListener("click", function () {
    var r = applyCoupon($("couponInput").value);
    $("couponMsg").textContent = r.ok ? r.message : r.error;
    $("couponMsg").className = "msg" + (r.ok ? "" : " error");
  });
  $("btnCheckout").addEventListener("click", function () {
    $("coTotal").textContent = inr(cartTotals().total);
    $("orderSuccess").hidden = true; $("checkoutForm").hidden = false;
    hide("cartOverlay"); show("checkoutOverlay");
  });
  $("checkoutForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = { name: $("coName").value, phone: $("coPhone").value.trim(), address: $("coAddress").value,
      city: $("coCity").value, pin: $("coPin").value.trim(), payment: $("coPayment").value };
    var r = placeOrder(d);
    if (!r.ok) { $("checkoutError").textContent = r.error; return; }
    $("checkoutError").textContent = "";
    $("checkoutForm").hidden = true;
    var s = $("orderSuccess");
    s.hidden = false;
    s.innerHTML = '<div class="success-box"><h4>Order placed: ' + r.order.id + "</h4>" +
      "<p>Thank you, " + esc(r.order.customer.name) + ". Total (demo): <b>" + inr(r.order.totals.total) +
      "</b> via " + esc(r.order.payment) + ". This is a demo store — nothing was charged and nothing will be shipped.</p>" +
      '<button class="big-btn" type="button" data-close="checkoutOverlay">Continue Shopping</button></div>';
  });
  $("adminForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var r = addProduct({ name: $("adName").value, price: $("adPrice").value, stock: $("adStock").value,
      category: $("adCategory").value, desc: $("adDesc").value });
    if (!r.ok) { $("adminError").textContent = r.error; return; }
    $("adminError").textContent = "";
    e.target.reset(); $("adStock").value = 10;
    hide("adminOverlay");
    $("search").value = r.product.name; renderGrid();
  });
  renderGrid(); renderCart(); renderBadges();
}
document.addEventListener("DOMContentLoaded", init);

/* Exposed for automated double-check tests */
window.Store = { state: state, addToCart: addToCart, setQty: setQty, cartTotals: cartTotals,
  applyCoupon: applyCoupon, toggleWish: toggleWish, addReview: addReview, placeOrder: placeOrder,
  validateCheckout: validateCheckout, addProduct: addProduct, filteredProducts: filteredProducts,
  productById: productById, avgRating: avgRating };
