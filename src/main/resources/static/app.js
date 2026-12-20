// ============================================================================
// E-Commerce REST API — demo frontend
//
// This file ONLY talks to the existing backend over fetch(). It does not
// compute totals, validate stock, decide authorization, or otherwise
// duplicate any business logic — every number and every 200/201/403 shown
// on screen is exactly what the Spring Boot API returned.
//
// Response shapes used below are limited to what has been explicitly
// confirmed:
//   - POST /api/auth/login        -> { token, tokenType }
//   - GET  /api/users/me          -> plain text (not JSON)
//   - POST /api/products          -> { id, name, description, price,
//                                       stock, categoryId, categoryName }
//     (GET /api/products is assumed to reuse this same ProductResponse
//      shape, since it is the same read-model as the create endpoint;
//      any missing field is just rendered as "—" rather than assumed.)
//   - POST /api/cart/items, GET /api/cart
//                                  -> { userId, items: [ { productId,
//                                       productName, price, quantity,
//                                       subtotal } ], total }
//     (PUT/DELETE cart-item responses are treated as the same shape,
//      per the note that "GET /api/cart uses the same cart structure".)
//   - error bodies                -> { status, error, message, path }
//
// Everything else (register response, category response, order response)
// has NOT been confirmed against the real backend, so it is rendered with
// renderGenericJson() — the raw JSON, exactly as returned, instead of
// guessed field names.
// ============================================================================

const TOKEN_KEY = "token";

// ---------------------------------------------------------------------------
// Low-level API + activity log
// ---------------------------------------------------------------------------

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function statusBucketClass(status) {
  if (status >= 200 && status < 300) return "activity-entry--2xx";
  if (status >= 400 && status < 500) return "activity-entry--4xx";
  if (status >= 500) return "activity-entry--5xx";
  return "activity-entry--other";
}

function logActivity(method, path, status, statusText) {
  const log = document.getElementById("activity-log");
  const entry = document.createElement("div");
  entry.className = "activity-entry " + statusBucketClass(status || 0);
  const label = status ? `${status} ${statusText || ""}`.trim() : "Network error";
  entry.innerHTML = `<span class="method">${method}</span> ${path} &rarr; ${label}`;
  log.insertBefore(entry, log.firstChild);
}

/**
 * Calls the backend directly. Returns:
 *   { ok, status, statusText, data, isJson }
 * `data` is the parsed JSON body when the response is JSON, otherwise the
 * raw text body (e.g. the plain-text /api/users/me response).
 */
async function apiCall(method, path, body) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  let fetchBody;
  if (body !== undefined && body !== null) {
    headers["Content-Type"] = "application/json";
    fetchBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, { method, headers, body: fetchBody });
  } catch (networkErr) {
    logActivity(method, path, null, null);
    throw networkErr;
  }

  const rawText = await response.text();
  let data = rawText;
  let isJson = false;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
      isJson = true;
    } catch (e) {
      data = rawText;
      isJson = false;
    }
  } else {
    data = null;
  }

  logActivity(method, path, response.status, response.statusText);

  return { ok: response.ok, status: response.status, statusText: response.statusText, data, isJson };
}

function extractErrorMessage(result) {
  if (result.isJson && result.data && typeof result.data === "object" && result.data.message) {
    return result.data.message;
  }
  if (typeof result.data === "string" && result.data) {
    return result.data;
  }
  return `${result.status} ${result.statusText}`;
}

function renderStatusLine(container, result) {
  const line = document.createElement("div");
  line.className = "status-line " + (result.ok ? "status-line--success" : "status-line--error");
  line.textContent = `${result.status} ${result.statusText}`;
  container.appendChild(line);
}

/** Renders any JSON value (object or array) as a raw, labeled block. */
function renderGenericJson(container, title, data) {
  const card = document.createElement("div");
  card.className = "generic-card";
  const h = document.createElement("h4");
  h.textContent = title;
  const pre = document.createElement("pre");
  pre.textContent = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  card.appendChild(h);
  card.appendChild(pre);
  container.appendChild(card);
}

function clearSlot(slot) {
  slot.innerHTML = "";
}

// ---------------------------------------------------------------------------
// JWT (client-side decode, informational only — never used for authorization)
// ---------------------------------------------------------------------------

function decodeJwtPayload(token) {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

function refreshJwtDisplay() {
  const pre = document.getElementById("jwt-payload");
  const token = getToken();
  if (!token) {
    pre.textContent = "No token stored.";
    return;
  }
  const payload = decodeJwtPayload(token);
  pre.textContent = payload
    ? JSON.stringify(payload, null, 2)
    : "Token stored, but could not be decoded as a JWT.";
}

// ---------------------------------------------------------------------------
// Auth state / header pill
// ---------------------------------------------------------------------------

function refreshAuthPill() {
  const pill = document.getElementById("auth-status");
  const token = getToken();
  if (token) {
    pill.textContent = "Logged in (JWT stored)";
    pill.className = "pill pill--success";
  } else {
    pill.textContent = "Not logged in";
    pill.className = "pill pill--muted";
  }
}

// ---------------------------------------------------------------------------
// 1. Authentication
// ---------------------------------------------------------------------------

document.getElementById("form-register").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const slot = document.getElementById("result-register");
  clearSlot(slot);

  const body = {
    name: form.name.value,
    email: form.email.value,
    password: form.password.value,
  };

  const result = await apiCall("POST", "/api/auth/register", body);
  renderStatusLine(slot, result);
  if (result.ok) {
    renderGenericJson(slot, "Register response (unconfirmed shape — shown raw)", result.data);
  } else {
    renderGenericJson(slot, "Error", { message: extractErrorMessage(result) });
  }
});

document.getElementById("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const slot = document.getElementById("result-login");
  clearSlot(slot);

  const body = {
    email: form.email.value,
    password: form.password.value,
  };

  const result = await apiCall("POST", "/api/auth/login", body);
  renderStatusLine(slot, result);

  if (result.ok && result.isJson && result.data && result.data.token) {
    setToken(result.data.token);
    refreshAuthPill();
    refreshJwtDisplay();
    renderGenericJson(slot, "Login response", { tokenType: result.data.tokenType, token: "(stored — hidden)" });
    // Automatically show who we are now logged in as.
    await loadCurrentUser();
  } else {
    renderGenericJson(slot, "Error", { message: extractErrorMessage(result) });
  }
});

document.getElementById("btn-logout").addEventListener("click", () => {
  clearToken();
  refreshAuthPill();
  refreshJwtDisplay();
  document.getElementById("result-whoami").innerHTML = "<em>Logged out.</em>";
});

// ---------------------------------------------------------------------------
// 2. Current user
// ---------------------------------------------------------------------------

async function loadCurrentUser() {
  const slot = document.getElementById("result-whoami");
  clearSlot(slot);
  const result = await apiCall("GET", "/api/users/me");
  renderStatusLine(slot, result);
  if (result.ok) {
    // Confirmed: this endpoint returns plain text, not JSON.
    const text = document.createElement("p");
    text.textContent = typeof result.data === "string" ? result.data : JSON.stringify(result.data);
    slot.appendChild(text);
  } else {
    renderGenericJson(slot, "Error", { message: extractErrorMessage(result) });
  }
}

document.getElementById("btn-whoami").addEventListener("click", loadCurrentUser);

// ---------------------------------------------------------------------------
// 3. Product catalog
// ---------------------------------------------------------------------------

function renderProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  const name = document.createElement("h4");
  name.textContent = product.name ?? "—";

  const desc = document.createElement("div");
  desc.className = "desc";
  desc.textContent = product.description ?? "";

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.innerHTML = `<span>$${product.price ?? "—"}</span><span>Stock: ${product.stock ?? "—"}</span>`;

  const category = document.createElement("div");
  category.className = "meta";
  category.innerHTML = `<span>Category: ${product.categoryName ?? "—"}</span><span>ID: ${product.id ?? "—"}</span>`;

  const addRow = document.createElement("div");
  addRow.className = "add-row";
  const qtyInput = document.createElement("input");
  qtyInput.type = "number";
  qtyInput.min = "1";
  qtyInput.value = "1";
  const addBtn = document.createElement("button");
  addBtn.textContent = "Add to Cart";
  addBtn.addEventListener("click", () => addToCart(product.id, parseInt(qtyInput.value || "1", 10)));
  addRow.appendChild(qtyInput);
  addRow.appendChild(addBtn);

  card.appendChild(name);
  card.appendChild(desc);
  card.appendChild(meta);
  card.appendChild(category);
  card.appendChild(addRow);
  return card;
}

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = "<em>Loading...</em>";
  const result = await apiCall("GET", "/api/products");

  if (!result.ok) {
    grid.innerHTML = "";
    renderGenericJson(grid, "Error", { message: extractErrorMessage(result) });
    return;
  }

  grid.innerHTML = "";
  const products = Array.isArray(result.data) ? result.data : [];
  if (products.length === 0) {
    grid.innerHTML = "<em>No products yet — create one from the Admin panel.</em>";
    return;
  }
  products.forEach((p) => grid.appendChild(renderProductCard(p)));
}

document.getElementById("btn-load-products").addEventListener("click", loadProducts);

// ---------------------------------------------------------------------------
// 4. Cart
// ---------------------------------------------------------------------------

function renderCart(cart) {
  const body = document.getElementById("cart-body");
  body.innerHTML = "";

  const items = Array.isArray(cart.items) ? cart.items : [];
  if (items.length === 0) {
    body.innerHTML = "<em>Cart is empty.</em>";
    return;
  }

  const table = document.createElement("table");
  table.className = "cart-table";
  table.innerHTML = `
    <thead>
      <tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
    </thead>
  `;
  const tbody = document.createElement("tbody");

  items.forEach((item) => {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.textContent = item.productName ?? "—";

    const tdPrice = document.createElement("td");
    tdPrice.textContent = "$" + (item.price ?? "—");

    const tdQty = document.createElement("td");
    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.min = "1";
    qtyInput.value = item.quantity ?? 1;
    qtyInput.style.width = "60px";
    tdQty.appendChild(qtyInput);

    const tdSubtotal = document.createElement("td");
    tdSubtotal.textContent = "$" + (item.subtotal ?? "—");

    const tdActions = document.createElement("td");
    const updateBtn = document.createElement("button");
    updateBtn.className = "btn-cart-action";
    updateBtn.textContent = "Update";
    updateBtn.addEventListener("click", () =>
      updateCartItem(item.productId, parseInt(qtyInput.value || "1", 10))
    );
    const removeBtn = document.createElement("button");
    removeBtn.className = "btn-cart-action btn-danger";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeCartItem(item.productId));
    tdActions.appendChild(updateBtn);
    tdActions.appendChild(removeBtn);

    tr.appendChild(tdName);
    tr.appendChild(tdPrice);
    tr.appendChild(tdQty);
    tr.appendChild(tdSubtotal);
    tr.appendChild(tdActions);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  body.appendChild(table);

  const total = document.createElement("div");
  total.className = "cart-total";
  total.textContent = `Total: $${cart.total ?? "—"}`;
  body.appendChild(total);
}

async function loadCart() {
  const body = document.getElementById("cart-body");
  const result = await apiCall("GET", "/api/cart");
  if (!result.ok) {
    body.innerHTML = "";
    renderGenericJson(body, "Error", { message: extractErrorMessage(result) });
    return;
  }
  if (result.isJson && result.data) {
    renderCart(result.data);
  } else {
    body.innerHTML = "";
    renderGenericJson(body, "Cart response", result.data);
  }
}

async function addToCart(productId, quantity) {
  const result = await apiCall("POST", "/api/cart/items", { productId, quantity });
  if (result.ok && result.isJson && result.data) {
    renderCart(result.data);
  } else if (!result.ok) {
    const body = document.getElementById("cart-body");
    body.innerHTML = "";
    renderGenericJson(body, "Error adding to cart", { message: extractErrorMessage(result) });
  }
}

async function updateCartItem(productId, quantity) {
  const result = await apiCall("PUT", `/api/cart/items/${productId}`, { quantity });
  if (result.ok && result.isJson && result.data) {
    renderCart(result.data);
  } else if (!result.ok) {
    const body = document.getElementById("cart-body");
    body.innerHTML = "";
    renderGenericJson(body, "Error updating cart item", { message: extractErrorMessage(result) });
  }
}

async function removeCartItem(productId) {
  const result = await apiCall("DELETE", `/api/cart/items/${productId}`);
  if (result.ok && result.isJson && result.data) {
    renderCart(result.data);
  } else if (result.ok) {
    // Some implementations return no body on delete — just reload.
    await loadCart();
  } else {
    const body = document.getElementById("cart-body");
    body.innerHTML = "";
    renderGenericJson(body, "Error removing cart item", { message: extractErrorMessage(result) });
  }
}

document.getElementById("btn-load-cart").addEventListener("click", loadCart);

// ---------------------------------------------------------------------------
// 5. Checkout
// ---------------------------------------------------------------------------

document.getElementById("btn-checkout").addEventListener("click", async () => {
  const slot = document.getElementById("result-checkout");
  clearSlot(slot);
  const result = await apiCall("POST", "/api/orders");
  renderStatusLine(slot, result);

  if (result.ok) {
    renderGenericJson(slot, "Order response (unconfirmed shape — shown raw)", result.data);
    // Reflect the real server-side effects: stock changed, cart cleared.
    await loadProducts();
    await loadCart();
  } else {
    renderGenericJson(slot, "Error", { message: extractErrorMessage(result) });
  }
});

// ---------------------------------------------------------------------------
// 6. Orders
// ---------------------------------------------------------------------------

document.getElementById("btn-load-orders").addEventListener("click", async () => {
  const body = document.getElementById("orders-body");
  body.innerHTML = "<em>Loading...</em>";
  const result = await apiCall("GET", "/api/orders");
  body.innerHTML = "";

  if (!result.ok) {
    renderGenericJson(body, "Error", { message: extractErrorMessage(result) });
    return;
  }

  const orders = Array.isArray(result.data) ? result.data : [result.data];
  if (orders.length === 0 || orders[0] === null) {
    body.innerHTML = "<em>No orders yet.</em>";
    return;
  }
  orders.forEach((order, idx) => renderGenericJson(body, `Order ${idx + 1} (raw)`, order));
});

// ---------------------------------------------------------------------------
// 7. Admin actions
// ---------------------------------------------------------------------------

document.getElementById("form-create-category").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const slot = document.getElementById("result-category");
  clearSlot(slot);

  const result = await apiCall("POST", "/api/categories", { name: form.name.value });
  renderStatusLine(slot, result);
  if (result.ok) {
    renderGenericJson(slot, "Category response (unconfirmed shape — shown raw)", result.data);
  } else {
    renderGenericJson(slot, "Error", { message: extractErrorMessage(result) });
  }
});

document.getElementById("btn-load-categories").addEventListener("click", async () => {
  const slot = document.getElementById("result-category");
  clearSlot(slot);
  const result = await apiCall("GET", "/api/categories");
  renderStatusLine(slot, result);
  if (result.ok) {
    renderGenericJson(slot, "Categories (raw — use the id shown here for Create Product)", result.data);
  } else {
    renderGenericJson(slot, "Error", { message: extractErrorMessage(result) });
  }
});

document.getElementById("form-create-product").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const slot = document.getElementById("result-product");
  clearSlot(slot);

  const body = {
    name: form.name.value,
    description: form.description.value,
    price: parseFloat(form.price.value),
    stock: parseInt(form.stock.value, 10),
    categoryId: parseInt(form.categoryId.value, 10),
  };

  const result = await apiCall("POST", "/api/products", body);
  renderStatusLine(slot, result);

  if (result.ok) {
    renderGenericJson(slot, "Product created", result.data);
    await loadProducts();
  } else {
    // This is the real RBAC demo: a USER token here comes back 403 Forbidden,
    // straight from the backend's @PreAuthorize check.
    renderGenericJson(slot, "Error", { message: extractErrorMessage(result) });
  }
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

refreshAuthPill();
refreshJwtDisplay();
if (getToken()) {
  loadCurrentUser();
}
