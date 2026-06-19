let cart = JSON.parse(localStorage.getItem("steelx-cart")) || [];
let activeCategory = "הכל";

const productsGrid = document.getElementById("productsGrid");
const categoryFilters = document.getElementById("categoryFilters");
const cartCount = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const productModal = document.getElementById("productModal");
const modalContent = document.getElementById("modalContent");

const formatPrice = (price) => `₪${Number(price).toLocaleString("he-IL")}`;

function saveCart() {
  localStorage.setItem("steelx-cart", JSON.stringify(cart));
  renderCart();
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCategories() {
  const categories = ["הכל", ...new Set(products.map(product => product.category))];

  categoryFilters.innerHTML = categories.map(category => `
    <button class="filter-btn ${category === activeCategory ? "active" : ""}" data-category="${category}">
      ${category}
    </button>
  `).join("");

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

function renderProducts() {
  const filtered = activeCategory === "הכל"
    ? products
    : products.filter(product => product.category === activeCategory);

  productsGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-img" style="background-image:url('${product.image}')"></div>
      <div class="product-body">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="price-row">
          <span class="price">${formatPrice(product.price)}</span>
          <small>${product.category}</small>
        </div>
        <div class="card-actions">
          <button class="btn primary" onclick="addToCart('${product.id}')">הוסף לעגלה</button>
          <button class="btn ghost" onclick="openProduct('${product.id}')">פרטים</button>
        </div>
      </div>
    </article>
  `).join("");
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  cartDrawer.classList.add("open");
}

function changeQty(productId, amount) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  item.qty += amount;

  if (item.qty <= 0) {
    cart = cart.filter(item => item.id !== productId);
  }

  saveCart();
}

function renderCart() {
  cartCount.textContent = getCartCount();
  cartTotal.textContent = formatPrice(getCartTotal());

  if (!cart.length) {
    cartItems.innerHTML = `<p class="empty">העגלה ריקה כרגע.</p>`;
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img" style="background-image:url('${item.image}')"></div>
      <div>
        <h4>${item.name}</h4>
        <small>${formatPrice(item.price)} × ${item.qty}</small>
      </div>
      <div class="qty-actions">
        <button onclick="changeQty('${item.id}', -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join("");
}

function openProduct(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  modalContent.innerHTML = `
    <div class="modal-image" style="background-image:url('${product.image}')"></div>
    <div class="modal-body">
      <p class="kicker">${product.category}</p>
      <h2>${product.name}</h2>
      <p>${product.description}</p>
      <div class="price-row">
        <span class="price">${formatPrice(product.price)}</span>
      </div>
      <div class="card-actions">
        <button class="btn primary" onclick="addToCart('${product.id}'); closeProductModal();">הוסף לעגלה</button>
        ${product.paymentLink ? `<a class="btn ghost" target="_blank" rel="noopener" href="${product.paymentLink}">לתשלום</a>` : ""}
      </div>
    </div>
  `;

  productModal.classList.add("open");
}

function closeProductModal() {
  productModal.classList.remove("open");
}

function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function checkoutWhatsapp() {
  if (!cart.length) {
    alert("העגלה ריקה");
    return;
  }

  const lines = cart.map(item => `• ${item.name} - כמות: ${item.qty} - ${formatPrice(item.price * item.qty)}`);
  const message = `שלום, אני רוצה להזמין מ-Steel-X:%0A%0A${lines.join("%0A")}%0A%0Aסה״כ: ${formatPrice(getCartTotal())}`;
  window.open(whatsappUrl(message), "_blank");
}

function setupEvents() {
  document.getElementById("openCartBtn").addEventListener("click", () => cartDrawer.classList.add("open"));
  document.getElementById("closeCartBtn").addEventListener("click", () => cartDrawer.classList.remove("open"));
  document.getElementById("checkoutWhatsapp").addEventListener("click", checkoutWhatsapp);
  document.getElementById("clearCart").addEventListener("click", () => {
    cart = [];
    saveCart();
  });

  document.getElementById("closeModal").addEventListener("click", closeProductModal);
  productModal.addEventListener("click", (event) => {
    if (event.target === productModal) closeProductModal();
  });

  document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });

  document.getElementById("whatsappMain").href = whatsappUrl("שלום, אני רוצה לשאול לגבי מוצרי Steel-X");
}

renderCategories();
renderProducts();
renderCart();
setupEvents();
