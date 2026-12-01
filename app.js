// The browser reaches the API through the host-mapped port.
const API_BASE = "http://localhost:8081/api";

const form = document.querySelector("#product-form");
const tbody = document.querySelector("#products-body");
const message = document.querySelector("#message");
const apiStatus = document.querySelector("#api-status");

async function checkApi() {
  try {
    const response = await fetch(`${API_BASE}/health`);
    if (!response.ok) throw new Error("API unavailable");
    apiStatus.textContent = "API connected";
    apiStatus.classList.add("ok");
  } catch {
    apiStatus.textContent = "API unavailable";
    apiStatus.classList.remove("ok");
  }
}

async function loadProducts() {
  tbody.innerHTML = '<tr><td colspan="5">Loading...</td></tr>';
  try {
    const response = await fetch(`${API_BASE}/products`);
    if (!response.ok) throw new Error("Could not load products");
    const products = await response.json();

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5">No products yet. Add your first product above.</td></tr>';
      return;
    }

    tbody.innerHTML = "";
    for (const product of products) {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${product.id}</td>
        <td></td>
        <td>${Number(product.price).toFixed(2)}</td>
        <td>${product.quantity}</td>
        <td><button class="delete" data-id="${product.id}">Delete</button></td>`;
      row.children[1].textContent = product.name;
      tbody.appendChild(row);
    }
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5">${error.message}. Check that Docker services are running.</td></tr>`;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const payload = {
    name: document.querySelector("#name").value.trim(),
    price: Number(document.querySelector("#price").value),
    quantity: Number(document.querySelector("#quantity").value)
  };

  try {
    const response = await fetch(`${API_BASE}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not add product");
    form.reset();
    message.textContent = "Product added successfully.";
    await loadProducts();
  } catch (error) {
    message.textContent = error.message;
  }
});

tbody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;
  try {
    const response = await fetch(`${API_BASE}/products/${button.dataset.id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Could not delete product");
    message.textContent = "Product deleted.";
    await loadProducts();
  } catch (error) {
    message.textContent = error.message;
  }
});

document.querySelector("#refresh").addEventListener("click", loadProducts);
checkApi();
loadProducts();
