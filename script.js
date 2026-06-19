let cart = JSON.parse(localStorage.getItem("steelx-cart-v2")) || [];
let currentCategory = "all";
let currentSort = "new";

const featuredProducts = document.getElementById("featuredProducts");
const productsGrid = document.getElementById("productsGrid");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const cartCount = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const productModal = document.getElementById("productModal");
const modalContent = document.getElementById("modalContent");

const formatPrice = (price) => `₪${Number(price).toLocaleString("he-IL")}`;

function saveCart() {
  localStorage.setItem("steelx-cart-v2", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(p => p.id === id);

  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1 });

  saveCart();
  cartDrawer.classList.add("open");
}

function changeQty(id, delta) {
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(p => p.id !== id);
  saveCart();
}

function renderCart() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  cartTotal.textContent = formatPrice(cart.reduce((sum, item) => sum + item.qty * item.price, 0));

  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty">העגלה ריקה.</p>';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-img" style="background-image:url('${item.image}')"></div>
      <div>
        <h4>${item.name}</h4>
        <small>${formatPrice(item.price)} × ${item.qty}</small>
      </div>
      <div class="qty">
        <button onclick="changeQty('${item.id}', -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join("");
}

function card(product) {
  return `
    <article class="product-card ${product.isNew ? "new" : ""}">
      <div class="product-image" style="background-image:url('${product.image}')"></div>
      <div class="product-body">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-bottom">
          <div>
            <button onclick="addToCart('${product.id}')" title="הוסף לעגלה">🛒</button>
            <small>פרטים</small>
          </div>
          <strong class="price">${formatPrice(product.price)}</strong>
        </div>
      </div>
    </article>
  `;
}

function renderFeatured() {
  featuredProducts.innerHTML = products.slice(0, 4).map(card).join("");
}

function renderCategories() {
  const categories = [...new Set(products.map(p => p.category))];
  categoryFilter.innerHTML = `<option value="all">כל הקטגוריות</option>` + 
    categories.map(cat => `<option value="${cat}">${cat}</option>`).join("");
}

function getFilteredProducts() {
  let list = [...products];

  if (currentCategory !== "all") {
    list = list.filter(p => p.category === currentCategory);
  }

  if (currentSort === "price-low") {
    list.sort((a, b) => a.price - b.price);
  } else if (currentSort === "price-high") {
    list.sort((a, b) => b.price - a.price);
  } else {
    list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  }

  return list;
}

function renderProducts() {
  productsGrid.innerHTML = getFilteredProducts().map(card).join("");
}

function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function checkoutWhatsapp() {
  if (!cart.length) {
    alert("העגלה ריקה");
    return;
  }

  const lines = cart.map(item => `• ${item.name} - כמות ${item.qty} - ${formatPrice(item.qty * item.price)}`).join("\n");
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const message = `שלום, אני רוצה להזמין מ-STEEL-X:\n\n${lines}\n\nסה״כ: ${formatPrice(total)}`;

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

  document.getElementById("mobileMenu").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });

  categoryFilter.addEventListener("change", (event) => {
    currentCategory = event.target.value;
    renderProducts();
  });

  sortFilter.addEventListener("change", (event) => {
    currentSort = event.target.value;
    renderProducts();
  });

  document.getElementById("mainWhatsapp").href = whatsappUrl("שלום, אני רוצה לשאול לגבי מוצרי STEEL-X");
}

renderCategories();
renderFeatured();
renderProducts();
renderCart();
setupEvents();
