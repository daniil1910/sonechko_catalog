const tg = window.Telegram?.WebApp;
const state = {
  products: [],
  category: "Усі",
  query: "",
};

if (tg) {
  tg.ready();
  tg.expand();
}

const productsEl = document.querySelector("#products");
const categoriesEl = document.querySelector("#categories");
const searchEl = document.querySelector("#search");
const countEl = document.querySelector("#count");
const template = document.querySelector("#product-template");

async function loadProducts() {
  const response = await fetch("products.json");
  state.products = await response.json();
  renderCategories();
  renderProducts();
}

function renderCategories() {
  const categories = ["Усі", ...new Set(state.products.map((product) => product.category))];
  categoriesEl.replaceChildren();

  for (const category of categories) {
    const button = document.createElement("button");
    button.className = `chip${category === state.category ? " active" : ""}`;
    button.type = "button";
    button.textContent = category;
    button.addEventListener("click", () => {
      state.category = category;
      renderCategories();
      renderProducts();
    });
    categoriesEl.append(button);
  }
}

function getVisibleProducts() {
  const query = state.query.toLowerCase();

  return state.products.filter((product) => {
    const matchesCategory = state.category === "Усі" || product.category === state.category;
    const matchesQuery = !query || `${product.name} ${product.category} ${product.age} ${product.gender}`.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });
}

function renderProducts() {
  const products = getVisibleProducts();
  productsEl.replaceChildren();
  countEl.textContent = products.length;

  for (const product of products) {
    const node = template.content.cloneNode(true);
    const photo = node.querySelector(".photo");
    const badge = node.querySelector(".badge");
    const button = node.querySelector(".interest");

    photo.src = product.image;
    photo.alt = product.name;
    badge.textContent = product.available ? "В наявності" : "Уточнити";
    badge.classList.toggle("off", !product.available);
    node.querySelector(".category").textContent = product.category;
    node.querySelector(".name").textContent = product.name;
    node.querySelector(".meta").textContent = `${product.age} · ${product.gender}`;
    node.querySelector(".price").textContent = `${product.price} грн`;

    button.addEventListener("click", () => sendInterest(product));
    productsEl.append(node);
  }
}

function sendInterest(product) {
  const payload = {
    type: "product_interest",
    product_id: product.id,
    name: product.name,
    price: product.price,
    category: product.category,
  };

  if (tg?.sendData) {
    tg.sendData(JSON.stringify(payload));
    return;
  }

  alert(`Товар: ${product.name}`);
}

searchEl.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderProducts();
});

loadProducts();
