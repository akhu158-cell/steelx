let cart = JSON.parse(localStorage.getItem("steelx-cart-v3")) || [];
let sortMode = "new";
let category = "all";

const featuredGrid = document.getElementById("featuredGrid");
const productsGrid = document.getElementById("productsGrid");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");

const formatPrice = price => `₪${Number(price).toLocaleString("he-IL")}`;

function saveCart() {
  localStorage.setItem("steelx-cart-v3", JSON.stringify(cart));
  renderCart();
}

function productCard(product) {
  return `
    <article class="product-card ${product.isNew ? "is-new" : ""}">
      <div class="product-art ${product.art || ""}"></div>
      <div class="product-body">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="product-bottom">
          <div class="product-actions">
            <button class="add-btn" onclick="addToCart('${product.id}')" aria-label="הוסף לעגלה">🛒</button>
            <small>פרטים</small>
          </div>
          <strong class="price">${formatPrice(product.price)}</strong>
        </div>
      </div>
    </article>
  `;
}

function renderFeatured() {
  featuredGrid.innerHTML = products.slice(0, 4).map(productCard).join("");
}

function renderCategories() {
  const cats = [...new Set(products.map(p => p.category))];
  categorySelect.innerHTML = `<option value="all">כל הקטגוריות</option>` + cats.map(c => `<option value="${c}">${c}</option>`).join("");
}

function getProducts() {
  let list = [...products];

  if (category !== "all") {
    list = list.filter(p => p.category === category);
  }

  if (sortMode === "low") {
    list.sort((a, b) => a.price - b.price);
  } else if (sortMode === "high") {
    list.sort((a, b) => b.price - a.price);
  } else {
    list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
  }

  return list;
}

function renderProducts() {
  productsGrid.innerHTML = getProducts().map(productCard).join("");
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const item = cart.find(p => p.id === id);

  if (item) item.qty += 1;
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
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

  cartCount.textContent = count;
  cartTotal.textContent = formatPrice(total);

  if (!cart.length) {
    cartItems.innerHTML = `<p class="empty">העגלה ריקה.</p>`;
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-thumb"></div>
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

function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function checkoutWhatsapp() {
  if (!cart.length) {
    alert("העגלה ריקה");
    return;
  }

  const lines = cart.map(item => `• ${item.name} - כמות ${item.qty} - ${formatPrice(item.price * item.qty)}`).join("\n");
  const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const message = `שלום, אני רוצה להזמין מ-STEEL-X:\n\n${lines}\n\nסה״כ: ${formatPrice(total)}`;

  window.open(whatsappUrl(message), "_blank");
}

document.getElementById("openCartBtn").addEventListener("click", () => cartDrawer.classList.add("open"));
document.getElementById("closeCartBtn").addEventListener("click", () => cartDrawer.classList.remove("open"));
document.getElementById("clearCart").addEventListener("click", () => { cart = []; saveCart(); });
document.getElementById("checkoutWhatsapp").addEventListener("click", checkoutWhatsapp);
document.getElementById("hamburger").addEventListener("click", () => document.getElementById("menu").classList.toggle("open"));

categorySelect.addEventListener("change", e => {
  category = e.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", e => {
  sortMode = e.target.value;
  renderProducts();
});

document.getElementById("mainWhatsapp").href = whatsappUrl("שלום, אני רוצה לשאול לגבי מוצרי STEEL-X");

renderCategories();
renderFeatured();
renderProducts();
renderCart();
