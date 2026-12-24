const PRODUCTS = [
  {
    id: "kambli",
    name: "Challakere kambli",
    kn: "ಚಳ್ಳಕೆರೆ ಕಂಬಳಿ",
    unit: "Handwoven sheep wool",
    blurb: "A handwoven blanket of coarse Deccani sheep wool, from Kuruba weavers in the Challakere region.",
    story: [
      "The wool is not of one length, so it is woven into a heavy blanket rather than a fine cloth. The colour is the colour of the fleece: black, brown, or cream.",
      "Households use a kambli from birth to death, and the Indian Army once bought them as ground insulation under tents.",
    ],
    facts: [
      { label: "Wool", value: "Deccani sheep" },
      { label: "Weave", value: "Handloom" },
      { label: "Colour", value: "Natural, from the fleece" },
      { label: "From", value: "Challakere region" },
    ],
    options: [
      {
        id: "fold",
        label: "Long fold",
        price: 4999,
        note: "Folded along its length, so the two pale stripes run together.",
        image: "assets/Kambali_1.jpeg",
        images: ["assets/Kambali_1.jpeg"],
      },
      {
        id: "open",
        label: "Open blanket",
        price: 9999,
        note: "Spread open. A second view shows the corner turned back.",
        image: "assets/Kambali.jpeg",
        images: ["assets/Kambali.jpeg", "assets/Kambali_2.webp"],
      },
    ],
    reviews: [],
  },
  {
    id: "ghee",
    name: "Ghee",
    kn: "ತುಪ್ಪ",
    price: 1499,
    unit: "Jar",
    image: "assets/Ghee.png",
    images: ["assets/Ghee.png", "assets/Ghee_1.png", "assets/Ghee_2.png", "assets/Ghee_3.png"],
    blurb: "Ghee from Challakere, jarred for the shelf.",
    story: [
      "The same jar, sealed, open, from above, and lifted on a spoon.",
    ],
    facts: [
      { label: "From", value: "Challakere" },
    ],
    reviews: [],
  },
  {
    id: "methi-basket",
    name: "Basket",
    kn: "ಬುಟ್ಟಿ",
    price: 499,
    unit: "Coiled grass",
    image: "assets/Basket_1.png",
    images: ["assets/Basket_1.png", "assets/Basket_2.png", "assets/Basket_4.png", "assets/Basket_5.png", "assets/Basket_6.png"],
    blurb: "A coiled grass basket, set with ganjala and methi, for dry grain.",
    story: [
      "After the coil is woven, the basket is washed and set with ganjala and methi. It is meant for dry stores such as ragi, chilli, and hurigadale, and it should stay dry.",
    ],
    facts: [
      { label: "Weave", value: "Coiled grass" },
      { label: "Set with", value: "ಗಂಜಲ, ಮೆಂತ್ಯ" },
      { label: "For", value: "Dry stores" },
    ],
    reviews: [],
  },
];

const picked = {};

const view = {
  scale: 1,
  rotate: 0,
  x: 0,
  y: 0,
  index: 0,
  product: null,
};

function currentOption(product) {
  const options = product?.options || [];
  if (!options.length) return null;
  return options.find((option) => option.id === picked[product.id]) || options[0];
}

function productImages(product) {
  const option = currentOption(product);
  if (option) return option.images?.length ? option.images : [option.image];
  if (product.images && product.images.length) return product.images;
  return product.image ? [product.image] : [];
}

function productImage(product) {
  return productImages(product)[0] || "";
}

function cartLine(product) {
  const option = currentOption(product);
  if (!option) {
    return {
      id: product.id,
      name: product.name,
      unit: product.unit,
      price: product.price,
      image: product.image,
    };
  }
  return {
    id: `${product.id}-${option.id}`,
    name: product.name,
    unit: option.label,
    price: option.price,
    image: option.image,
  };
}

function optionsHtml(product) {
  const current = currentOption(product);
  return (product.options || [])
    .map(
      (option) => `
      <button type="button" class="price-option${option.id === current.id ? " is-on" : ""}" data-pick="${product.id}" data-option="${option.id}" aria-pressed="${option.id === current.id}">
        <img src="${option.image}" alt="">
        <span class="price-option-name">${option.label}</span>
        <span class="price-option-price">${formatInr(option.price)}</span>
        <span class="price-option-note">${option.note}</span>
      </button>`
    )
    .join("");
}

function selectOption(productId, optionId) {
  picked[productId] = optionId;
  const product = PRODUCTS.find((item) => item.id === productId);
  const option = currentOption(product);
  document.querySelectorAll(`[data-pick="${productId}"]`).forEach((btn) => {
    const on = btn.dataset.option === option.id;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
  });
  const photo = document.querySelector(`article[data-open-product="${productId}"] .stall-photo img`);
  if (photo) photo.src = option.image;
  if (view.product?.id !== productId) return;
  view.index = 0;
  const img = document.querySelector("[data-viewer-img]");
  img.src = productImage(product);
  img.alt = product.name;
  resetView();
  renderViews(product);
  document.querySelector("[data-detail-kicker]").textContent = option.label;
  document.querySelector("[data-detail-price]").textContent = formatInr(option.price);
}

function applyTransform() {
  const img = document.querySelector("[data-viewer-img]");
  if (!img) return;
  img.style.transform = `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px)) scale(${view.scale}) rotate(${view.rotate}deg)`;
}

function resetView() {
  view.scale = 1;
  view.rotate = 0;
  view.x = 0;
  view.y = 0;
  applyTransform();
}

function stars(n) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

function factsHtml(facts) {
  return (facts || [])
    .map(
      (f) => `
      <li>
        <span>${f.label}</span>
        ${f.value}
      </li>`
    )
    .join("");
}

function renderViews(product) {
  const images = productImages(product);
  const mount = document.querySelector("[data-views]");
  if (!mount) return;
  if (images.length < 2) {
    mount.hidden = true;
    mount.innerHTML = "";
    return;
  }
  mount.hidden = false;
  mount.innerHTML = images
    .map(
      (src, i) => `
      <button type="button" data-view="${i}" class="${i === view.index ? "is-on" : ""}" aria-label="View ${i + 1}" aria-pressed="${i === view.index}">
        <img src="${src}" alt="">
      </button>`
    )
    .join("");
}

function showImage(index) {
  if (!view.product) return;
  const images = productImages(view.product);
  view.index = (index + images.length) % images.length;
  const img = document.querySelector("[data-viewer-img]");
  img.src = images[view.index];
  img.alt = view.product.name;
  resetView();
  document.querySelectorAll("[data-view]").forEach((btn) => {
    const on = Number(btn.dataset.view) === view.index;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
  });
}

function openProduct(product) {
  view.product = product;
  view.index = 0;
  resetView();
  const img = document.querySelector("[data-viewer-img]");
  const images = productImages(product);
  img.src = images[0] || "";
  img.alt = product.name;
  renderViews(product);
  const option = currentOption(product);
  const choice = document.querySelector("[data-detail-options]");
  if (product.options) {
    choice.hidden = false;
    choice.innerHTML = optionsHtml(product);
  } else {
    choice.hidden = true;
    choice.innerHTML = "";
  }
  document.querySelector("[data-detail-kicker]").textContent = option ? option.label : product.unit || "";
  document.querySelector("[data-detail-kn]").textContent = product.kn || "";
  document.querySelector("[data-detail-name]").textContent = product.name;
  document.querySelector("[data-detail-blurb]").textContent = product.blurb || "";
  document.querySelector("[data-detail-price]").textContent = formatInr(option ? option.price : product.price);
  document.querySelector("[data-detail-story]").innerHTML = (product.story || [])
    .map((p) => `<p>${p}</p>`)
    .join("");
  document.querySelector("[data-detail-facts]").innerHTML = factsHtml(product.facts);
  const reviews = product.reviews || [];
  const reviewBlock = document.querySelector(".reviews");
  reviewBlock.hidden = reviews.length === 0;
  document.querySelector("[data-reviews]").innerHTML = reviews
    .map(
      (r) => `
      <article class="review">
        <div class="stars">${stars(r.stars)}</div>
        <strong>${r.name}</strong>
        <p>${r.text}</p>
      </article>`
    )
    .join("");
  openOverlay("#product-overlay");
}

function renderGrid() {
  const root = document.querySelector("[data-products]");
  root.innerHTML = PRODUCTS.map(
    (p, i) => `
    <article class="stall${i % 2 ? " stall-flip" : ""}" data-open-product="${p.id}">
      <button class="stall-photo" type="button" data-open-product="${p.id}">
        <img src="${productImage(p)}" alt="${p.name}">
      </button>
      <div class="stall-copy">
        <p class="kicker">${p.unit}</p>
        <p class="stall-kn" lang="kn">${p.kn}</p>
        <h2 class="stall-name">${p.name}</h2>
        <p class="stall-blurb">${p.blurb}</p>
        <ul class="stall-facts">
          ${factsHtml(p.facts)}
        </ul>
        ${p.options ? `<div class="price-options" role="group" aria-label="Price">${optionsHtml(p)}</div>` : ""}
        <div class="stall-buy">
          ${p.options ? "" : `<div class="price">${formatInr(p.price)}</div>`}
          <button class="add-pill" type="button" data-quick-add="${p.id}">Add</button>
        </div>
        <button class="stall-look" type="button" data-open-product="${p.id}">Look closer</button>
      </div>
    </article>`
  ).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderGrid();

  document.querySelector("[data-products]").addEventListener("click", (e) => {
    const pick = e.target.closest("[data-option]");
    if (pick) {
      selectOption(pick.dataset.pick, pick.dataset.option);
      return;
    }
    const add = e.target.closest("[data-quick-add]");
    if (add) {
      const product = PRODUCTS.find((p) => p.id === add.dataset.quickAdd);
      if (product) addToCart(cartLine(product));
      return;
    }
    const btn = e.target.closest("[data-open-product]");
    if (!btn) return;
    const product = PRODUCTS.find((p) => p.id === btn.dataset.openProduct);
    if (product) openProduct(product);
  });

  document.querySelector("[data-views]").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-view]");
    if (!btn) return;
    showImage(Number(btn.dataset.view));
  });

  document.querySelector("[data-close-product]").addEventListener("click", () => {
    closeOverlay("#product-overlay");
  });
  document.querySelector("#product-overlay").addEventListener("click", (e) => {
    if (e.target.id === "product-overlay") closeOverlay("#product-overlay");
  });

  document.querySelector("[data-zoom-in]").addEventListener("click", () => {
    view.scale = Math.min(4, view.scale + 0.25);
    applyTransform();
  });
  document.querySelector("[data-zoom-out]").addEventListener("click", () => {
    view.scale = Math.max(0.5, view.scale - 0.25);
    applyTransform();
  });
  document.querySelector("[data-rot-left]").addEventListener("click", () => {
    view.rotate -= 90;
    applyTransform();
  });
  document.querySelector("[data-rot-right]").addEventListener("click", () => {
    view.rotate += 90;
    applyTransform();
  });
  document.querySelector("[data-reset-view]").addEventListener("click", resetView);

  const stage = document.querySelector("[data-stage]");
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX - view.x, y: e.clientY - view.y };
    stage.classList.add("is-dragging");
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    view.x = e.clientX - drag.x;
    view.y = e.clientY - drag.y;
    applyTransform();
  });
  const stopDrag = () => {
    drag = null;
    stage.classList.remove("is-dragging");
  };
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
  stage.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      view.scale = Math.min(4, Math.max(0.5, view.scale + (e.deltaY > 0 ? -0.12 : 0.12)));
      applyTransform();
    },
    { passive: false }
  );

  document.querySelector("[data-detail-options]").addEventListener("click", (e) => {
    const pick = e.target.closest("[data-option]");
    if (!pick) return;
    selectOption(pick.dataset.pick, pick.dataset.option);
  });

  document.querySelector("[data-add-cart]").addEventListener("click", () => {
    if (view.product) addToCart(cartLine(view.product));
  });

  document.querySelectorAll("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!view.product) return;
      showPaymentHold();
    });
  });

  const want = location.hash.replace("#", "");
  if (want) {
    const product = PRODUCTS.find((p) => p.id === want);
    if (product) openProduct(product);
  }
});
