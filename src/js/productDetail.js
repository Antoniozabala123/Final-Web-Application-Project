import { renderCustomization } from "./customization.js";
import { addCartItem, updateCartItem } from "./cart.js";
import { calculatePrice, formatCurrency } from "./pricing.js";

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

export function createProductDialog(productsById, onSaved) {
    const dialog = document.querySelector("#product-dialog");
    const content = document.querySelector("#product-detail-content");
    if (!dialog || !content) throw new Error("The product details dialog is missing from this page.");

    let activeProduct = null;
    let editingItemId = null;

    function readConfiguration(form) {
        const values = new FormData(form);
        const size = activeProduct.sizes.find((option) => option.id === values.get("size"));
        const material = activeProduct.materials.find((option) => option.id === values.get("material"));
        const finish = activeProduct.finishes.find((option) => option.id === values.get("finish"));
        return {
            size: size.id,
            sizeName: size.name,
            material: material.id,
            materialName: material.name,
            finish: finish.id,
            finishName: finish.name,
            quantity: Number(values.get("quantity")),
            notes: String(values.get("notes") || "").trim()
        };
    }

    function updatePrice(form) {
        const priceElement = content.querySelector("#configuration-price");
        const saveButton = content.querySelector('[type="submit"]');
        const result = calculatePrice(activeProduct, readConfiguration(form));
        if (result.status === "priced") {
            priceElement.textContent = `Estimated subtotal: ${formatCurrency(result.total)} (${formatCurrency(result.unitPrice)} each)`;
            priceElement.className = "price-result";
            saveButton.textContent = editingItemId ? "Save changes" : "Add to cart";
        } else if (result.status === "quote") {
            priceElement.textContent = `${result.message} Add this item to your quote request.`;
            priceElement.className = "price-result quote-result";
            saveButton.textContent = editingItemId ? "Save quote item" : "Add to quote list";
        } else {
            priceElement.textContent = result.message;
            priceElement.className = "price-result error";
            saveButton.textContent = editingItemId ? "Save changes" : "Add to cart";
        }
        return result;
    }

    function open(product, itemToEdit = null) {
        activeProduct = product;
        editingItemId = itemToEdit?.id || null;
        const configuration = itemToEdit?.configuration || {};
        const category = escapeHtml(product.category);
        content.innerHTML = `
      <div class="detail-layout">
        <div class="detail-image-wrap">
          <img class="detail-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
        </div>
        <div class="detail-copy">
          <p class="eyebrow">${category}</p>
          <h2 id="product-dialog-title">${escapeHtml(product.name)}</h2>
          <p>${escapeHtml(product.description)}</p>
          <form id="product-config-form">
            ${renderCustomization(product, configuration)}
            <p id="configuration-price" class="price-result" aria-live="polite"></p>
            <div class="dialog-actions">
              <button type="submit" class="button button-primary">${editingItemId ? "Save changes" : "Add to cart"}</button>
              <button type="button" class="button button-secondary" data-close-dialog>Close</button>
            </div>
          </form>
        </div>
      </div>
    `;
        dialog.setAttribute("aria-labelledby", "product-dialog-title");
        const image = content.querySelector(".detail-image");
        image.addEventListener("error", () => { image.src = "image/products/placeholder.svg"; }, { once: true });

        const form = content.querySelector("#product-config-form");
        form.addEventListener("input", () => updatePrice(form));
        form.addEventListener("change", () => updatePrice(form));
        content.querySelector("[data-close-dialog]").addEventListener("click", () => dialog.close());
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!form.reportValidity()) return;

            const configuration = readConfiguration(form);
            const price = calculatePrice(product, configuration);
            if (price.status === "invalid") {
                updatePrice(form);
                return;
            }
            const selectedItem = {
                id: editingItemId || undefined,
                productId: product.id,
                name: product.name,
                image: product.image,
                currency: "USD",
                configuration,
                price
            };

            if (editingItemId) updateCartItem(editingItemId, selectedItem);
            else addCartItem(selectedItem);
            dialog.close();
            onSaved?.();
        });

        updatePrice(form);
        if (!dialog.open) dialog.showModal();
    }

    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
    });

    return { open };
}
