import { loadCatalog } from "./api.js";
import { createProductDialog } from "./productDetail.js";
import { getCart, renderCart } from "./cart.js";
import { initCheckout } from "./checkout.js";
import { formatCurrency } from "./pricing.js";

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

function getStartingPrice(product) {
    const firstTier = product.priceTiers?.[0];
    return firstTier ? `From ${formatCurrency(firstTier.unitPrice)} per item` : "Custom quote";
}

function initializeCatalog(catalog) {
    const products = catalog.products;
    const productsById = new Map(products.map((product) => [product.id, product]));
    const grid = document.querySelector("#product-grid");
    const status = document.querySelector("#catalog-status");
    const search = document.querySelector("#catalog-search");
    const category = document.querySelector("#catalog-category");
    const cartItems = document.querySelector("#cart-items");
    const notice = document.querySelector("#catalog-notice");
    const query = new URLSearchParams(window.location.search);
    const dialog = createProductDialog(productsById, renderCurrentCart);

    if (notice) notice.textContent = catalog.notice;
    search.value = query.get("q") || "";

    const categories = [...new Set(products.map((product) => product.category))].sort();
    category.innerHTML += categories.map((name) =>
        `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`
    ).join("");
    category.value = query.get("category") || "";

    function renderProducts() {
        const searchTerm = search.value.trim().toLowerCase();
        const selectedCategory = category.value;
        const visibleProducts = products.filter((product) => {
            const matchesCategory = !selectedCategory || product.category === selectedCategory;
            const searchable = `${product.name} ${product.category} ${product.description}`.toLowerCase();
            return matchesCategory && searchable.includes(searchTerm);
        });

        status.textContent = `${visibleProducts.length} product${visibleProducts.length === 1 ? "" : "s"} found`;
        if (visibleProducts.length === 0) {
            grid.innerHTML = '<p class="empty-state">No products match your search. Try another term or category.</p>';
            return;
        }

        grid.innerHTML = visibleProducts.map((product) => `
      <article class="product-card">
        <button type="button" class="product-card-open" data-open-product="${escapeHtml(product.id)}">
          <img src="${escapeHtml(product.image)}" alt="" loading="lazy">
          <span class="product-card-body">
            <span class="product-category">${escapeHtml(product.category)}</span>
            <strong>${escapeHtml(product.name)}</strong>
            <span class="product-description">${escapeHtml(product.description)}</span>
            <span class="product-price">${getStartingPrice(product)}</span>
          </span>
        </button>
        <button type="button" class="button button-primary product-configure" data-open-product="${escapeHtml(product.id)}">
          View and configure
        </button>
      </article>
    `).join("");

        grid.querySelectorAll("img").forEach((image) => {
            image.addEventListener("error", () => { image.src = "image/products/placeholder.svg"; }, { once: true });
        });
    }

    function renderCurrentCart() {
        renderCart(cartItems, productsById, {
            onEdit: (itemId) => {
                const item = getCart().find((cartItem) => cartItem.id === itemId);
                const product = productsById.get(item.productId);
                if (!product) {
                    throw new Error("This cart item is no longer in the catalog.");
                }
                dialog.open(product, item);
            }
        });
    }

    grid.addEventListener("click", (event) => {
        const button = event.target.closest("[data-open-product]");
        if (!button) return;
        const product = productsById.get(button.dataset.openProduct);
        if (!product) {
            status.textContent = "That product could not be found in the catalog.";
            return;
        }
        dialog.open(product);
    });

    search.addEventListener("input", renderProducts);
    category.addEventListener("change", renderProducts);
    window.addEventListener("cart:change", renderCurrentCart);
    renderProducts();
    renderCurrentCart();
    initCheckout(productsById);
}

const catalogStatus = document.querySelector("#catalog-status");
loadCatalog()
    .then(initializeCatalog)
    .catch((error) => {
        if (catalogStatus) catalogStatus.textContent = error.message;
    });