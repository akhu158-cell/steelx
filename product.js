const params = new URLSearchParams(window.location.search);
const productId = params.get("id") || products[0].id;
const product = products.find(p => p.id === productId) || products[0];

document.title = `STEEL-X | ${product.name}`;
$("detailName").textContent = product.name;
$("detailDescription").textContent = product.description;
$("detailPrice").textContent = formatPrice(product.price);
$("detailArt").className = `detail-product-art ${product.art || ""}`;
$("detailNew").style.display = product.isNew ? "inline-block" : "none";
$("specValues").innerHTML = `<div>${product.specs?.blade || "inches 3.7"}</div><div>${product.specs?.steel || "D2 Tool Steel"}</div><div>${product.specs?.handle || "Black Aluminum"}</div>`;
$("addDetailToCart").addEventListener("click", () => addToCart(product.id));
$("customOrderBtn").addEventListener("click", () => {
  const note = $("engravingNote").value.trim();
  const message = `שלום, אני רוצה הזמנה מותאמת עבור ${product.name}${note ? `\nהערות: ${note}` : ""}`;
  window.open(whatsappUrl(message), "_blank");
});