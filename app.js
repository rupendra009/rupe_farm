(() => {
  const SIZES = [
    { key: "250g", label: "250g", grams: 250 },
    { key: "500g", label: "500g", grams: 500 },
    { key: "750g", label: "750g", grams: 750 },
    { key: "1kg", label: "1kg", grams: 1000 },
    { key: "1.5kg", label: "1.5kg", grams: 1500 },
    { key: "2kg", label: "2kg", grams: 2000 }
  ];

  const PRODUCTS = [
    {
      id: "apple",
      name: "Apple",
      category: "fruit",
      emoji: "🍎",
      perKg: 220,
      popularity: 96,
      desc: "Crisp, fresh apples packed hygienically."
    },
    {
      id: "banana",
      name: "Banana",
      category: "fruit",
      emoji: "🍌",
      perKg: 70,
      popularity: 92,
      desc: "Naturally sweet bananas for daily energy."
    },
    {
      id: "orange",
      name: "Orange",
      category: "fruit",
      emoji: "🍊",
      perKg: 160,
      popularity: 78,
      desc: "Juicy oranges, rich in vitamin C."
    },
    {
      id: "grapes",
      name: "Grapes",
      category: "fruit",
      emoji: "🍇",
      perKg: 180,
      popularity: 74,
      desc: "Sweet grapes, cleaned and carefully packed."
    },
    {
      id: "mango",
      name: "Mango",
      category: "fruit",
      emoji: "🥭",
      perKg: 240,
      popularity: 88,
      desc: "Seasonal sweetness with premium selection."
    },
    {
      id: "pomegranate",
      name: "Pomegranate",
      category: "fruit",
      emoji: "🍎",
      perKg: 260,
      popularity: 66,
      desc: "Fresh pomegranate for juice and salads."
    },
    {
      id: "tomato",
      name: "Tomato",
      category: "veg",
      emoji: "🍅",
      perKg: 60,
      popularity: 98,
      desc: "Firm tomatoes for curries, salads, and sauces."
    },
    {
      id: "onion",
      name: "Onion",
      category: "veg",
      emoji: "🧅",
      perKg: 55,
      popularity: 94,
      desc: "Everyday onions, clean and ready to store."
    },
    {
      id: "potato",
      name: "Potato",
      category: "veg",
      emoji: "🥔",
      perKg: 45,
      popularity: 90,
      desc: "Fresh potatoes for fries, curries, and more."
    },
    {
      id: "carrot",
      name: "Carrot",
      category: "veg",
      emoji: "🥕",
      perKg: 80,
      popularity: 76,
      desc: "Crunchy carrots, great for salads and cooking."
    },
    {
      id: "capsicum",
      name: "Capsicum",
      category: "veg",
      emoji: "🫑",
      perKg: 140,
      popularity: 70,
      desc: "Fresh capsicum, hygienically packed."
    },
    {
      id: "cucumber",
      name: "Cucumber",
      category: "veg",
      emoji: "🥒",
      perKg: 65,
      popularity: 72,
      desc: "Cool and crisp cucumbers for salads and raita."
    }
  ];

  const els = {
    year: document.getElementById("year"),
    productGrid: document.getElementById("productGrid"),
    quickPickList: document.getElementById("quickPickList"),
    searchInput: document.getElementById("searchInput"),
    cartCountBadge: document.getElementById("cartCountBadge"),
    cartItems: document.getElementById("cartItems"),
    cartTotal: document.getElementById("cartTotal"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    checkoutBtn: document.getElementById("checkoutBtn"),
    checkoutSummaryItems: document.getElementById("checkoutSummaryItems"),
    checkoutTotal: document.getElementById("checkoutTotal"),
    checkoutForm: document.getElementById("checkoutForm"),
    checkoutModal: document.getElementById("checkoutModal"),
    toast: document.getElementById("appToast"),
    toastMessage: document.getElementById("toastMessage")
  };

  const state = {
    filter: "all",
    sort: "popular",
    query: "",
    cart: loadCart()
  };

  function formatMoney(amount) {
    const rounded = Math.round(amount);
    return `₹${rounded.toLocaleString("en-IN")}`;
  }

  function sizeByKey(key) {
    return SIZES.find((s) => s.key === key) || SIZES[1];
  }

  function priceFor(product, sizeKey) {
    const size = sizeByKey(sizeKey);
    const kg = size.grams / 1000;
    return product.perKg * kg;
  }

  function cartKey(productId, sizeKey) {
    return `${productId}__${sizeKey}`;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem("rf_cart_v1");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return {};
      return parsed;
    } catch {
      return {};
    }
  }

  function saveCart() {
    localStorage.setItem("rf_cart_v1", JSON.stringify(state.cart));
  }

  function cartEntries() {
    return Object.values(state.cart || {});
  }

  function cartCount() {
    return cartEntries().reduce((sum, item) => sum + item.qty, 0);
  }

  function cartTotal() {
    return cartEntries().reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  }

  function setToast(message) {
    if (!els.toast || !els.toastMessage) return;
    els.toastMessage.textContent = message;
    const t = bootstrap.Toast.getOrCreateInstance(els.toast, { delay: 2200 });
    t.show();
  }

  function updateCartUI() {
    const entries = cartEntries();
    els.cartCountBadge.textContent = String(cartCount());
    els.cartTotal.textContent = formatMoney(cartTotal());

    const canCheckout = entries.length > 0;
    els.checkoutBtn.disabled = !canCheckout;
    els.clearCartBtn.disabled = !canCheckout;

    if (entries.length === 0) {
      els.cartItems.innerHTML = `
        <div class="cart-empty">
          <div class="fw-semibold mb-1">Your cart is empty</div>
          <div class="small">Add fruits and vegetables to continue.</div>
        </div>
      `;
      return;
    }

    els.cartItems.innerHTML = entries
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((item) => {
        const sub = item.unitPrice * item.qty;
        return `
          <div class="cart-item" data-key="${item.key}">
            <div class="cart-item-top">
              <div>
                <p class="cart-title">${escapeHtml(item.name)}</p>
                <p class="cart-subtitle">${escapeHtml(item.sizeKey)} • ${formatMoney(item.unitPrice)} each</p>
              </div>
              <button class="btn btn-sm btn-outline-dark" type="button" data-action="remove" aria-label="Remove item">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
            <div class="d-flex align-items-center justify-content-between">
              <div class="qty-controls">
                <button class="qty-btn" type="button" data-action="dec" aria-label="Decrease quantity">
                  <i class="fa-solid fa-minus"></i>
                </button>
                <div class="qty-pill">${item.qty}</div>
                <button class="qty-btn" type="button" data-action="inc" aria-label="Increase quantity">
                  <i class="fa-solid fa-plus"></i>
                </button>
              </div>
              <div class="fw-bold">${formatMoney(sub)}</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function updateCheckoutSummaryUI() {
    const entries = cartEntries();
    els.checkoutTotal.textContent = formatMoney(cartTotal());

    if (entries.length === 0) {
      els.checkoutSummaryItems.innerHTML = `
        <div class="cart-empty">
          <div class="fw-semibold mb-1">No items yet</div>
          <div class="small">Add items to cart to see the summary.</div>
        </div>
      `;
      return;
    }

    els.checkoutSummaryItems.innerHTML = entries
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((item) => {
        return `
          <div class="summary-row">
            <div class="summary-left">
              <p class="summary-name">${escapeHtml(item.name)}</p>
              <p class="summary-meta">${escapeHtml(item.sizeKey)} • Qty ${item.qty}</p>
            </div>
            <div class="fw-bold">${formatMoney(item.unitPrice * item.qty)}</div>
          </div>
        `;
      })
      .join("");
  }

  function addToCart(productId, sizeKey, qty = 1) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;
    const safeQty = Number.isFinite(qty) ? Math.max(1, Math.min(99, Math.floor(qty))) : 1;
    const size = sizeByKey(sizeKey);
    const key = cartKey(product.id, size.key);
    const existing = state.cart[key];
    const unitPrice = priceFor(product, size.key);

    state.cart[key] = {
      key,
      productId: product.id,
      name: product.name,
      sizeKey: size.key,
      unitPrice,
      qty: Math.min(99, (existing?.qty || 0) + safeQty)
    };

    saveCart();
    updateCartUI();
    updateCheckoutSummaryUI();
    setToast(`${product.name} (${size.label}) added to cart`);
  }

  function removeFromCart(key) {
    if (!state.cart[key]) return;
    delete state.cart[key];
    saveCart();
    updateCartUI();
    updateCheckoutSummaryUI();
  }

  function setCartQty(key, nextQty) {
    const item = state.cart[key];
    if (!item) return;
    const qty = Math.max(1, Math.min(99, Math.floor(nextQty)));
    item.qty = qty;
    saveCart();
    updateCartUI();
    updateCheckoutSummaryUI();
  }

  function clearCart() {
    state.cart = {};
    saveCart();
    updateCartUI();
    updateCheckoutSummaryUI();
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function productCard(product) {
    const baseSize = "500g";
    const initialPrice = priceFor(product, baseSize);
    const categoryBadge = product.category === "fruit" ? "Fruit" : "Vegetable";
    const icon = product.category === "fruit" ? "fa-apple-whole" : "fa-carrot";

    const sizeOptions = SIZES.map((s) => `<option value="${s.key}">${s.label}</option>`).join("");
    return `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="product-card reveal" data-product="${product.id}">
          <div class="product-media">
            <div class="product-media-inner">
              <div class="d-flex align-items-center gap-3">
                <div class="product-emoji" aria-hidden="true">${product.emoji}</div>
                <div>
                  <div class="product-name">${escapeHtml(product.name)}</div>
                  <div class="small text-muted">₹${product.perKg}/kg • Hygienic pack</div>
                </div>
              </div>
              <div class="product-badges">
                <span class="badge badge-soft d-inline-flex align-items-center gap-2">
                  <i class="fa-solid ${icon}"></i>
                  <span>${categoryBadge}</span>
                </span>
              </div>
            </div>
          </div>
          <div class="product-body">
            <div class="product-desc">${escapeHtml(product.desc)}</div>
            <div class="size-row">
              <label class="small text-muted mb-0" for="size_${product.id}">Packet size</label>
              <select id="size_${product.id}" class="form-select form-select-sm w-auto" data-role="size">
                ${sizeOptions}
              </select>
              <div class="ms-auto price" data-role="price">${formatMoney(initialPrice)}</div>
            </div>
            <div class="d-flex gap-2 mt-3">
              <button class="btn btn-success w-100 d-inline-flex align-items-center justify-content-center gap-2" type="button" data-action="add">
                <i class="fa-solid fa-cart-plus"></i>
                <span>Add to cart</span>
              </button>
              <button class="btn btn-outline-dark" type="button" data-action="quick" title="Add 1 quickly">
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderQuickPicks() {
    const picks = [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, 4);
    els.quickPickList.innerHTML = picks
      .map((p) => {
        const sizeKey = "500g";
        const price = formatMoney(priceFor(p, sizeKey));
        const icon = p.category === "fruit" ? "fa-apple-whole" : "fa-carrot";
        return `
          <div class="quick-pick" data-product="${p.id}">
            <div class="quick-pick-left">
              <div class="item-chip"><i class="fa-solid ${icon}"></i></div>
              <div class="min-w-0">
                <div class="quick-title">${escapeHtml(p.name)}</div>
                <div class="quick-meta">${sizeKey} • ${price}</div>
              </div>
            </div>
            <button class="btn btn-sm btn-dark d-inline-flex align-items-center gap-2" type="button" data-action="quickAdd">
              <i class="fa-solid fa-cart-plus"></i>
              <span>Add</span>
            </button>
          </div>
        `;
      })
      .join("");
  }

  function applyFiltersSortSearch(list) {
    let out = list;
    if (state.filter !== "all") {
      out = out.filter((p) => p.category === state.filter);
    }
    if (state.query.trim()) {
      const q = state.query.trim().toLowerCase();
      out = out.filter((p) => p.name.toLowerCase().includes(q));
    }
    switch (state.sort) {
      case "name":
        out = [...out].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "priceLow":
        out = [...out].sort((a, b) => a.perKg - b.perKg);
        break;
      case "priceHigh":
        out = [...out].sort((a, b) => b.perKg - a.perKg);
        break;
      case "popular":
      default:
        out = [...out].sort((a, b) => b.popularity - a.popularity);
        break;
    }
    return out;
  }

  function renderProducts() {
    const visible = applyFiltersSortSearch(PRODUCTS);
    els.productGrid.innerHTML = visible.map(productCard).join("");

    const cards = els.productGrid.querySelectorAll("[data-product]");
    for (const card of cards) {
      const productId = card.getAttribute("data-product");
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) continue;
      const sizeSelect = card.querySelector('[data-role="size"]');
      const priceEl = card.querySelector('[data-role="price"]');
      if (sizeSelect) {
        sizeSelect.value = "500g";
        sizeSelect.addEventListener("change", () => {
          const price = priceFor(product, sizeSelect.value);
          priceEl.textContent = formatMoney(price);
        });
      }

      const addBtn = card.querySelector('[data-action="add"]');
      const quickBtn = card.querySelector('[data-action="quick"]');
      const getSize = () => (sizeSelect ? sizeSelect.value : "500g");

      if (addBtn) addBtn.addEventListener("click", () => addToCart(product.id, getSize(), 1));
      if (quickBtn) quickBtn.addEventListener("click", () => addToCart(product.id, getSize(), 1));
    }

    refreshRevealObserver();
  }

  function wireFiltersAndSort() {
    document.addEventListener("click", (e) => {
      const btn = e.target instanceof Element ? e.target.closest("[data-filter]") : null;
      if (!btn) return;
      const next = btn.getAttribute("data-filter");
      if (!next) return;
      state.filter = next;
      for (const el of document.querySelectorAll("[data-filter]")) el.classList.remove("active");
      btn.classList.add("active");
      renderProducts();
    });

    document.addEventListener("click", (e) => {
      const btn = e.target instanceof Element ? e.target.closest("[data-sort]") : null;
      if (!btn) return;
      const next = btn.getAttribute("data-sort");
      if (!next) return;
      state.sort = next;
      renderProducts();
    });

    if (els.searchInput) {
      els.searchInput.addEventListener("input", () => {
        state.query = els.searchInput.value || "";
        renderProducts();
      });
    }
  }

  function wireCartEvents() {
    els.cartItems.addEventListener("click", (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const row = target.closest(".cart-item");
      if (!row) return;
      const key = row.getAttribute("data-key");
      if (!key) return;

      const actionEl = target.closest("[data-action]");
      const action = actionEl?.getAttribute("data-action");
      if (!action) return;

      if (action === "remove") {
        removeFromCart(key);
        return;
      }
      if (action === "inc") {
        setCartQty(key, (state.cart[key]?.qty || 1) + 1);
        return;
      }
      if (action === "dec") {
        setCartQty(key, (state.cart[key]?.qty || 1) - 1);
      }
    });

    els.clearCartBtn.addEventListener("click", () => {
      clearCart();
      setToast("Cart cleared");
    });
  }

  function wireQuickPicks() {
    els.quickPickList.addEventListener("click", (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const actionEl = target.closest("[data-action]");
      if (!actionEl) return;
      const wrap = target.closest("[data-product]");
      const productId = wrap?.getAttribute("data-product");
      if (!productId) return;
      addToCart(productId, "500g", 1);
    });
  }

  function normalizePhone(value) {
    const digits = String(value || "").replaceAll(/\D/g, "");
    return digits;
  }

  function validPhone(value) {
    const digits = normalizePhone(value);
    return digits.length >= 10 && digits.length <= 14;
  }

  function wireCheckout() {
    if (!els.checkoutModal) return;
    if (!wireCheckout.modalWired) {
      els.checkoutModal.addEventListener("show.bs.modal", () => {
        updateCheckoutSummaryUI();
        if (els.checkoutForm) {
          els.checkoutForm.classList.remove("was-validated");
          els.checkoutForm.reset();
        }
      });
      wireCheckout.modalWired = true;
    }

    if (!els.checkoutForm) return;
    if (els.checkoutForm.dataset.wired === "1") return;
    els.checkoutForm.dataset.wired = "1";
    els.checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const nameEl = document.getElementById("customerName");
      const phoneEl = document.getElementById("customerPhone");
      const emailEl = document.getElementById("customerEmail");
      const addressEl = document.getElementById("customerAddress");

      const cartOk = cartEntries().length > 0;
      const nameOk = Boolean(nameEl?.value?.trim());
      const phoneOk = validPhone(phoneEl?.value);
      const emailOk = Boolean(emailEl?.value) && emailEl.checkValidity();
      const addressOk = Boolean(addressEl?.value?.trim());

      if (phoneEl) phoneEl.value = normalizePhone(phoneEl.value);

      if (nameEl) nameEl.setCustomValidity(nameOk ? "" : "Invalid");
      if (phoneEl) phoneEl.setCustomValidity(phoneOk ? "" : "Invalid");
      if (addressEl) addressEl.setCustomValidity(addressOk ? "" : "Invalid");

      els.checkoutForm.classList.add("was-validated");

      if (!cartOk) {
        setToast("Cart is empty");
        return;
      }
      if (!(nameOk && phoneOk && emailOk && addressOk)) return;

      const orderId = `RF-${Date.now().toString(36).toUpperCase()}`;
      const total = formatMoney(cartTotal());

      const modalBody = els.checkoutModal.querySelector(".modal-body");
      if (modalBody) {
        modalBody.innerHTML = `
          <div class="text-center py-4">
            <div class="display-6 fw-bold mb-2">Order Placed</div>
            <div class="text-muted mb-3">Thank you! Your order has been recorded.</div>
            <div class="d-inline-flex flex-column align-items-start gap-1 border rounded-4 p-3 bg-white">
              <div><span class="text-muted">Order ID:</span> <span class="fw-bold">${orderId}</span></div>
              <div><span class="text-muted">Total:</span> <span class="fw-bold">${total}</span></div>
              <div class="text-muted small">Name: ${escapeHtml(nameEl.value.trim())}</div>
              <div class="text-muted small">Phone: ${escapeHtml(normalizePhone(phoneEl.value))}</div>
              <div class="text-muted small">Email: ${escapeHtml(emailEl.value.trim())}</div>
              <div class="text-muted small">Address: ${escapeHtml(addressEl.value.trim())}</div>
            </div>
            <div class="mt-4 d-flex justify-content-center gap-2 flex-wrap">
              <button type="button" class="btn btn-dark" data-bs-dismiss="modal">Done</button>
              <button type="button" class="btn btn-outline-dark" id="newOrderBtn">Start New Order</button>
            </div>
          </div>
        `;
      }

      clearCart();
      setToast("Order placed successfully");

      const newOrderBtn = document.getElementById("newOrderBtn");
      if (newOrderBtn) {
        newOrderBtn.addEventListener("click", () => {
          const instance = bootstrap.Modal.getInstance(els.checkoutModal) || bootstrap.Modal.getOrCreateInstance(els.checkoutModal);
          instance.hide();
        });
      }

      els.checkoutModal.addEventListener(
        "hidden.bs.modal",
        () => {
          restoreCheckoutModalContent();
        },
        { once: true }
      );
    });
  }

  function checkoutModalTemplate() {
    const template = document.createElement("template");
    template.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-6">
          <form id="checkoutForm" novalidate>
            <div class="mb-3">
              <label for="customerName" class="form-label">Full name</label>
              <input id="customerName" class="form-control" type="text" autocomplete="name" required />
              <div class="invalid-feedback">Enter your name.</div>
            </div>
            <div class="mb-3">
              <label for="customerPhone" class="form-label">Phone</label>
              <input id="customerPhone" class="form-control" type="tel" autocomplete="tel" inputmode="tel" required />
              <div class="invalid-feedback">Enter a valid phone number.</div>
            </div>
            <div class="mb-3">
              <label for="customerEmail" class="form-label">Email</label>
              <input id="customerEmail" class="form-control" type="email" autocomplete="email" required />
              <div class="invalid-feedback">Enter a valid email.</div>
            </div>
            <div class="mb-3">
              <label for="customerAddress" class="form-label">Address</label>
              <textarea id="customerAddress" class="form-control" rows="3" autocomplete="street-address" required></textarea>
              <div class="invalid-feedback">Enter your delivery address.</div>
            </div>
            <button id="placeOrderBtn" class="btn btn-dark w-100 d-flex align-items-center justify-content-center gap-2" type="submit">
              <i class="fa-solid fa-bag-shopping"></i>
              <span>Place Order</span>
            </button>
            <div class="small text-muted mt-2">This is a demo checkout. Order details are shown as confirmation.</div>
          </form>
        </div>
        <div class="col-lg-6">
          <div class="order-summary">
            <div class="d-flex align-items-center justify-content-between mb-2">
              <div class="fw-semibold">Order Summary</div>
              <span class="badge text-bg-dark">Live</span>
            </div>
            <div id="checkoutSummaryItems" class="summary-items"></div>
            <div class="border-top pt-3 mt-3 d-flex justify-content-between">
              <div class="text-muted">Total</div>
              <div class="fw-bold" id="checkoutTotal">₹0</div>
            </div>
            <div class="summary-note mt-3">
              <i class="fa-solid fa-circle-info"></i>
              <span>Tip: You can change quantity in the cart before placing the order.</span>
            </div>
          </div>
        </div>
      </div>
    `;
    return template.content;
  }

  function restoreCheckoutModalContent() {
    const modalBody = els.checkoutModal?.querySelector(".modal-body");
    if (!modalBody) return;
    modalBody.innerHTML = "";
    modalBody.appendChild(checkoutModalTemplate());

    els.checkoutSummaryItems = document.getElementById("checkoutSummaryItems");
    els.checkoutTotal = document.getElementById("checkoutTotal");
    els.checkoutForm = document.getElementById("checkoutForm");

    updateCheckoutSummaryUI();
    wireCheckout();
  }

  let revealObserver = null;
  function refreshRevealObserver() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const el of document.querySelectorAll(".reveal")) el.classList.add("in");
      return;
    }

    if (!("IntersectionObserver" in window)) {
      for (const el of document.querySelectorAll(".reveal")) el.classList.add("in");
      return;
    }

    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    for (const el of document.querySelectorAll(".reveal:not(.in)")) revealObserver.observe(el);
  }

  function init() {
    if (els.year) els.year.textContent = String(new Date().getFullYear());
    renderQuickPicks();
    renderProducts();
    wireFiltersAndSort();
    wireCartEvents();
    wireQuickPicks();
    wireCheckout();
    updateCartUI();
    updateCheckoutSummaryUI();

    refreshRevealObserver();
    window.addEventListener("resize", () => refreshRevealObserver());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
