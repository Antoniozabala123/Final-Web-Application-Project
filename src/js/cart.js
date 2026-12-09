import { calculatePrice, formatCurrency } from "./pricing.js";

const CART_KEY = "printSolutions.cart.v1";

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

function readCart() {
    const stored = localStorage.getItem(CART_KEY);
    if (!stored) return [];

    try {
        const cart = JSON.parse(stored);
        if (!Array.isArray(cart)) throw new Error("Cart data is not a list.");
        return cart;
    } catch (error) {
        throw new Error(`Could not read your saved cart: ${error.message}`);
    }
}

function saveCart(cart) {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
        throw new Error(`Could not save your cart: ${error.message}`);
    }
    window.dispatchEvent(new CustomEvent("cart:change", { detail: cart }));
}

function updateCartCount() {
    const count = readCart().length;
    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
        badge.textContent = String(count);
        badge.setAttribute("aria-label", `${count} items in cart`);
    });
}

function createItemId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return `item-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function getCart() {
    return readCart();
}

export function addCartItem(item) {
    const cart = readCart();
    cart.push({ ...item, id: item.id || createItemId() });
    saveCart(cart);
    return cart;
}

export function updateCartItem(id, updates) {
    const cart = readCart();
    const index = cart.findIndex((item) => item.id === id);
    if (index < 0) throw new Error("The selected cart item was not found.");
    cart[index] = { ...cart[index], ...updates };
    saveCart(cart);
    return cart[index];
}

export function removeCartItem(id) {
    saveCart(readCart().filter((item) => item.id !== id));
}

export function clearCart() {
    saveCart([]);
}

export function renderCart(container, productsById, { onEdit } = {}) {
    const cart = readCart();
    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-state">Your cart is empty. Choose a product to get started.</p>';
        return;
    }

    container.innerHTML = cart.map((item) => {
        const price = item.price?.status === "priced"
            ? formatCurrency(item.price.total, item.currency)
            : "Custom quote";
        const minQuantity = productsById.get(item.productId)?.minQuantity || 1;
        return `
      <article class="cart-item" data-cart-item="${escapeHtml(item.id)}">
        <img src="${escapeHtml(item.image)}" alt="" loading="lazy">
        <div class="cart-item-info">
          <div class="cart-item-title">
            <h3>${escapeHtml(item.name)}</h3>
            ${item.price?.status === "quote" ? '<span class="status-badge">Quote required</span>' : ""}
          </div>
          <p>${escapeHtml(item.configuration.sizeName)} · ${escapeHtml(item.configuration.materialName)} · ${escapeHtml(item.configuration.finishName)}</p>
          ${item.configuration.notes ? `<p>${escapeHtml(item.configuration.notes)}</p>` : ""}
          <div class="cart-item-actions">
            <label>Quantity
              <input data-cart-quantity="${escapeHtml(item.id)}" type="number" min="${minQuantity}" step="1"
                value="${Number(item.configuration.quantity)}">
            </label>
            <button type="button" class="text-button" data-edit-item="${escapeHtml(item.id)}">Edit options</button>
            <button type="button" class="text-button text-danger" data-remove-item="${escapeHtml(item.id)}">Remove</button>
          </div>
        </div>
        <strong class="cart-item-price">${price}</strong>
      </article>
    `;
    }).join("");

    container.querySelectorAll("[data-cart-quantity]").forEach((input) => {
        input.addEventListener("change", () => {
            const item = readCart().find((cartItem) => cartItem.id === input.dataset.cartQuantity);
            const product = productsById.get(item.productId);
            const quantity = Number(input.value);
            const price = calculatePrice(product, { ...item.configuration, quantity });
            if (price.status === "invalid") {
                input.setCustomValidity(price.message);
                input.reportValidity();
                input.setCustomValidity("");
                input.value = item.configuration.quantity;
                return;
            }
            updateCartItem(item.id, {
                configuration: { ...item.configuration, quantity },
                price
            });
        });
    });

    container.querySelectorAll("[data-remove-item]").forEach((button) => {
        button.addEventListener("click", () => removeCartItem(button.dataset.removeItem));
    });

    container.querySelectorAll("[data-edit-item]").forEach((button) => {
        button.addEventListener("click", () => onEdit?.(button.dataset.editItem));
    });
}

function refreshCartCount() {
    try {
        updateCartCount();
    } catch (error) {
        console.error("Could not display the saved cart count.", error);
    }
}

window.addEventListener("cart:change", refreshCartCount);
window.addEventListener("storage", refreshCartCount);
refreshCartCount();