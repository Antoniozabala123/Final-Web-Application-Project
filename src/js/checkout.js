import { clearCart, getCart } from "./cart.js";
import { formatCurrency } from "./pricing.js";
import { submitQuoteRequest } from "./quote.js";
import { submitRequest } from "./api.js";
import { uploadArtwork } from "./fileUpload.js";

function showStatus(element, message, type) {
    element.textContent = message;
    element.className = `form-status ${type}`;
}

function renderCheckoutSummary(cart, summaryElement, requestType) {
    if (cart.length === 0) {
        summaryElement.textContent = "Your order summary will appear here.";
        return;
    }

    const quoteRequired = cart.some((item) => item.price?.status === "quote");
    const total = cart.reduce((sum, item) => {
        return sum + (item.price?.status === "priced" ? item.price.total : 0);
    }, 0);
    const heading = quoteRequired || requestType === "quote"
        ? "The shop will confirm a final quote."
        : `Estimated subtotal: ${formatCurrency(total)}`;
    summaryElement.textContent = `${cart.length} item(s). ${heading} No online payment is collected.`;
}

export function initCheckout(productsById) {
    const form = document.querySelector("#checkout-form");
    const itemsContainer = document.querySelector("#cart-items");
    const summary = document.querySelector("#checkout-summary");
    const status = document.querySelector("#checkout-status");
    const requestType = document.querySelector("#request-type");

    if (!form || !itemsContainer || !summary || !status || !requestType) return;

    function refresh() {
        const cart = getCart();
        renderCheckoutSummary(cart, summary, requestType.value);
    }

    requestType.addEventListener("change", refresh);
    window.addEventListener("cart:change", refresh);
    refresh();

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const cart = getCart();
        if (cart.length === 0) {
            showStatus(status, "Add at least one product before submitting.", "error");
            return;
        }

        const data = new FormData(form);
        const files = Array.from(form.querySelector('[name="artwork"]').files || []);
        const attachments = [];
        const submitButton = form.querySelector('[type="submit"]');
        submitButton.disabled = true;
        showStatus(status, files.length ? "Uploading artwork and submitting..." : "Submitting request...", "pending");

        try {
            for (const file of files) {
                attachments.push(await uploadArtwork(file));
            }

            const type = requestType.value === "quote" || cart.some((item) => item.price?.status === "quote")
                ? "quote"
                : "order";
            const request = {
                type,
                customer: {
                    name: String(data.get("name")).trim(),
                    email: String(data.get("email")).trim(),
                    phone: String(data.get("phone") || "").trim()
                },
                items: cart,
                notes: String(data.get("notes") || "").trim(),
                attachments
            };

            const result = type === "quote"
                ? await submitQuoteRequest(request)
                : await submitRequest(request);

            clearCart();
            form.reset();
            const confirmation = result.mode === "local-demo"
                ? `Request ${result.record.id} saved in this browser only (demo mode). Email and spreadsheet integrations are not configured.`
                : `Request ${result.record.id} was sent through ${result.integrations.join(" and ")}.`;
            showStatus(status, confirmation, result.mode === "local-demo" ? "notice" : "success");
        } catch (error) {
            showStatus(status, error.message, "error");
        } finally {
            submitButton.disabled = false;
            refresh();
        }
    });
}
