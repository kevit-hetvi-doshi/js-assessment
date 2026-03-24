const productListEl = document.getElementById("productList");
const cartItemsEl = document.getElementById("cartItems");
const categorySelect = document.getElementById("categorySelect");
const searchInput = document.getElementById("searchInput");
const totalAmountEl = document.getElementById("totalAmount");

let products = [];
let categories = [];
let cart = JSON.parse(localStorage.getItem("cart")) || {};

document.addEventListener("DOMContentLoaded", init);
searchInput.addEventListener("input", renderProducts);
categorySelect.addEventListener("change", renderProducts);

async function init() {

  productListEl.innerHTML = "Loading Products and Categories...";
  await fetchData();

  renderCart();
}

// Product functions
async function fetchData() {
  try {
    const prodRes = await fetch("https://fakestoreapi.com/products");

    if (!prodRes.ok) {
      throw new Error("Failed to fetch products");
    }
    products = await prodRes.json();

    const catRes = await fetch("https://fakestoreapi.com/products/categories");

    if (!catRes.ok) {
      throw new Error("Failed to fetch categories");
    }
    categories = await catRes.json();

    renderCategories();
    renderProducts();

  } catch (error) {
      productListEl.innerHTML = "Error loading products.";

      const retryBtn = document.createElement("button");
      retryBtn.className = "retry-btn";
      retryBtn.textContent = "Retry";
      productListEl.appendChild(retryBtn);

      retryBtn.onclick = () => {
        productListEl.innerHTML = "Loading Products and Categories...";
        fetchData();
  }
}
}

function renderCategories() {
  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });
}

function getFilteredProducts() {
  const search = searchInput.value.toLowerCase();
  const category = categorySelect.value;

  return products
    .filter(p => !category || p.category === category)
    .filter(p => p.title.toLowerCase().includes(search));
}

function renderProducts() {
  productListEl.innerHTML = "";

  const filtered = getFilteredProducts();

  if (filtered.length === 0) {
    productListEl.innerHTML = `
      <p style="grid-column: span 2; text-align: center; color: red;">
        No products found matching your search/filters criteria.
      </p>
    `;
    return;
  }

  filtered.forEach(p => {
    const div = document.createElement("div");
    div.className = "product";
    div.innerHTML = `
      <strong>${p.title}</strong>
      <p class="price">$${p.price}</p>
      <button class="addToCart" onclick="addToCart(${p.id})">Add to Cart</button>
    `;
    productListEl.appendChild(div);
  });
}

// Cart functions
function addToCart(id) {
  const product = products.find(p => p.id === id);

  if (cart[id]) {
    cart[id].qty++;
  } else {
    cart[id] = {
      id: product.id,
      title: product.title,
      price: product.price,
      qty: 1
    };
  }

  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  cart[id].qty += delta;
  if (cart[id].qty < 1) cart[id].qty = 1;
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  cartItemsEl.innerHTML = "";

 const items = Object.values(cart);

  console.log("Cart from localStorage:", items);

  if (items == null || items.length === 0) {
    cartItemsEl.textContent = "No Items added to cart yet";
    totalAmountEl.textContent = "";
    return;
  }

  items.forEach(item => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <div class="cart-item-title">
        <strong>${item.title}</strong>
        <p class="price">$${item.price}</p>
      </div>
      <div class="cart-item-controls">
      <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      <p>${item.qty}</p>
      <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
      <button class="remove-btn" onclick="removeItem(${item.id})">Remove</button>
      </div>
    `;
    cartItemsEl.appendChild(div);
  });

  totalAmountEl.innerHTML = `<div class="total">
  <strong>Total</strong>
  <strong>$${calculateTotal()}</strong>
  </div>
  <div class="checkout">
  <button class="checkout-btn">Checkout</button>
  <button class="clear-btn" onclick="clearCart()">Clear Cart</button>
  </div>`;
}

function calculateTotal() {
  return Object.values(cart)
    .reduce((sum, item) => sum + item.price * item.qty, 0)
    .toFixed(2);
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function clearCart() {
  cart = {};
  saveCart();
  renderCart();
}
