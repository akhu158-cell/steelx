let cart = JSON.parse(localStorage.getItem("steelx-cart-v4")) || [];
let sortMode = "new", category = "all";
const $ = id => document.getElementById(id);
const formatPrice = price => `₪${Number(price).toLocaleString("he-IL")}`;

function saveCart(){ localStorage.setItem("steelx-cart-v4", JSON.stringify(cart)); renderCart(); }
function productCard(p){ return `
<article class="product-card ${p.isNew ? "is-new" : ""}">
  <a href="product.html?id=${p.id}" class="product-art ${p.art || ""}" aria-label="פתח פרטי מוצר"></a>
  <div class="product-body">
    <h3>${p.name}</h3><p>${p.description}</p>
    <div class="product-bottom">
      <div class="product-actions">
        <button class="add-btn" onclick="addToCart('${p.id}')" aria-label="הוסף לעגלה">🛒</button>
        <a class="details-link" href="product.html?id=${p.id}">פרטים</a>
      </div>
      <strong class="price">${formatPrice(p.price)}</strong>
    </div>
  </div>
</article>`}
function renderFeatured(){ if($("featuredGrid")) $("featuredGrid").innerHTML = products.slice(0,4).map(productCard).join(""); }
function renderCategories(){ if(!$("categorySelect")) return; const cats=[...new Set(products.map(p=>p.category))]; $("categorySelect").innerHTML='<option value="all">כל הקטגוריות</option>'+cats.map(c=>`<option value="${c}">${c}</option>`).join("");}
function getProducts(){ let list=[...products]; if(category!=="all") list=list.filter(p=>p.category===category); if(sortMode==="low") list.sort((a,b)=>a.price-b.price); else if(sortMode==="high") list.sort((a,b)=>b.price-a.price); else list.sort((a,b)=>Number(b.isNew)-Number(a.isNew)); return list;}
function renderProducts(){ if($("productsGrid")) $("productsGrid").innerHTML = getProducts().map(productCard).join("");}
function addToCart(id){ const p=products.find(x=>x.id===id); const item=cart.find(x=>x.id===id); if(item)item.qty++; else cart.push({...p,qty:1}); saveCart(); $("cartDrawer")?.classList.add("open");}
function changeQty(id,delta){ const item=cart.find(x=>x.id===id); if(!item)return; item.qty+=delta; if(item.qty<=0) cart=cart.filter(x=>x.id!==id); saveCart();}
function renderCart(){ const count=cart.reduce((s,i)=>s+i.qty,0), total=cart.reduce((s,i)=>s+i.qty*i.price,0); if($("cartCount")) $("cartCount").textContent=count; if($("cartTotal")) $("cartTotal").textContent=formatPrice(total); if(!$("cartItems")) return; if(!cart.length){$("cartItems").innerHTML='<p class="empty">העגלה ריקה.</p>';return;} $("cartItems").innerHTML=cart.map(i=>`<div class="cart-item"><div class="cart-thumb"></div><div><h4>${i.name}</h4><small>${formatPrice(i.price)} × ${i.qty}</small></div><div class="qty"><button onclick="changeQty('${i.id}',-1)">−</button><span>${i.qty}</span><button onclick="changeQty('${i.id}',1)">+</button></div></div>`).join("");}
function whatsappUrl(message){ return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`; }
function checkoutWhatsapp(){ if(!cart.length){alert("העגלה ריקה");return;} const lines=cart.map(i=>`• ${i.name} - כמות ${i.qty} - ${formatPrice(i.price*i.qty)}`).join("\n"); const total=cart.reduce((s,i)=>s+i.qty*i.price,0); window.open(whatsappUrl(`שלום, אני רוצה להזמין מ-STEEL-X:\n\n${lines}\n\nסה״כ: ${formatPrice(total)}`),"_blank");}

$("openCartBtn")?.addEventListener("click",()=>$("cartDrawer")?.classList.add("open"));
$("closeCartBtn")?.addEventListener("click",()=>$("cartDrawer")?.classList.remove("open"));
$("clearCart")?.addEventListener("click",()=>{cart=[];saveCart();});
$("checkoutWhatsapp")?.addEventListener("click",checkoutWhatsapp);
$("hamburger")?.addEventListener("click",()=>$("menu")?.classList.toggle("open"));
$("categorySelect")?.addEventListener("change",e=>{category=e.target.value;renderProducts();});
$("sortSelect")?.addEventListener("change",e=>{sortMode=e.target.value;renderProducts();});
if($("mainWhatsapp")) $("mainWhatsapp").href=whatsappUrl("שלום, אני רוצה לשאול לגבי מוצרי STEEL-X");
renderCategories(); renderFeatured(); renderProducts(); renderCart();