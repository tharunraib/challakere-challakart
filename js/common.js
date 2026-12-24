const CART_KEY = "challakart-cart";

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  renderCart();
}

function cartCount() {
  return readCart().reduce((n, item) => n + item.qty, 0);
}

function cartTotal() {
  return readCart().reduce((n, item) => n + item.price * item.qty, 0);
}

function formatInr(n) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

function addToCart(product, qty = 1) {
  const items = readCart();
  const found = items.find((item) => item.id === product.id);
  if (found) found.qty += qty;
  else items.push({ ...product, qty });
  writeCart(items);
  toast("Added");
}

function setQty(id, qty) {
  let items = readCart();
  items = items
    .map((item) => (item.id === id ? { ...item, qty } : item))
    .filter((item) => item.qty > 0);
  writeCart(items);
}

function toast(message) {
  const el = document.querySelector(".toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-on");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("is-on"), 2200);
}

function renderCart() {
  const countEls = document.querySelectorAll("[data-cart-count]");
  countEls.forEach((el) => {
    el.textContent = cartCount();
  });

  const list = document.querySelector("[data-cart-items]");
  const total = document.querySelector("[data-cart-total]");
  if (!list) return;

  const items = readCart();
  if (!items.length) {
    list.innerHTML = `<p class="empty-cart">Empty</p>`;
  } else {
    list.innerHTML = items
      .map(
        (item) => `
        <article class="cart-item">
          <img src="${item.image}" alt="">
          <div>
            <strong>${item.name}</strong>
            <div class="muted">${item.unit ? `${item.unit} · ` : ""}${formatInr(item.price)}</div>
            <div class="qty">
              <button type="button" data-qty="${item.id}" data-delta="-1" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty="${item.id}" data-delta="1" aria-label="Increase">+</button>
            </div>
          </div>
          <button class="btn-ghost" type="button" data-remove="${item.id}">Remove</button>
        </article>`
      )
      .join("");
  }
  if (total) total.textContent = formatInr(cartTotal());
}

function openCart() {
  document.querySelector(".drawer")?.classList.add("is-open");
  document.querySelector(".drawer-bg")?.classList.add("is-open");
}

function closeCart() {
  document.querySelector(".drawer")?.classList.remove("is-open");
  document.querySelector(".drawer-bg")?.classList.remove("is-open");
}

function openOverlay(sel) {
  document.querySelector(sel)?.classList.add("is-open");
}

function closeOverlay(sel) {
  document.querySelector(sel)?.classList.remove("is-open");
}

function showPaymentHold() {
  const mount = document.querySelector("[data-qr-mount]");
  if (mount) mount.replaceChildren();
  const note = document.querySelector("[data-qr-note]");
  if (note) note.textContent = "Payment is not open yet. The cart keeps what you chose on this browser.";
  openOverlay("#qr-overlay");
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector("[data-menu]")?.addEventListener("click", () => {
    document.querySelector(".nav-links")?.classList.toggle("is-open");
  });

  document.querySelector("[data-open-cart]")?.addEventListener("click", openCart);
  document.querySelector("[data-close-cart]")?.addEventListener("click", closeCart);
  document.querySelector(".drawer-bg")?.addEventListener("click", closeCart);

  document.querySelector("[data-cart-items]")?.addEventListener("click", (e) => {
    const qty = e.target.closest("[data-qty]");
    const remove = e.target.closest("[data-remove]");
    if (qty) {
      const item = readCart().find((i) => i.id === qty.dataset.qty);
      if (item) setQty(item.id, item.qty + Number(qty.dataset.delta));
    }
    if (remove) setQty(remove.dataset.remove, 0);
  });

  document.querySelector("[data-checkout]")?.addEventListener("click", () => {
    if (!readCart().length) {
      toast("Add something first");
      return;
    }
    showPaymentHold();
  });

  document.querySelectorAll("[data-close-qr]").forEach((btn) => {
    btn.addEventListener("click", () => closeOverlay("#qr-overlay"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCart();
      closeOverlay("#qr-overlay");
      closeOverlay("#product-overlay");
    }
  });

  renderCart();
});
