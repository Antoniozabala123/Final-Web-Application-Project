function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function renderOptions(options, selectedId) {
  return options
    .map((option) => {
      const selected = option.id === selectedId ? " selected" : "";
      return `<option value="${escapeHtml(option.id)}"${selected}>${escapeHtml(option.name)}</option>`;
    })
    .join("");
}

export function renderCustomization(product, configuration = {}) {
  const firstMaterial = product.materials[0].id;
  const firstSize = product.sizes[0].id;
  const firstFinish = product.finishes[0].id;

  return `
    <div class="config-grid">
      <label>
        Size
        <select name="size" required>
          ${renderOptions(product.sizes, configuration.size || firstSize)}
        </select>
      </label>
      <label>
        Material
        <select name="material" required>
          ${renderOptions(product.materials, configuration.material || firstMaterial)}
        </select>
      </label>
      <label>
        Finish
        <select name="finish" required>
          ${renderOptions(product.finishes, configuration.finish || firstFinish)}
        </select>
      </label>
      <label>
        Quantity
        <input name="quantity" type="number" min="${product.minQuantity}" step="1"
          value="${Number(configuration.quantity) || product.minQuantity}" required>
        <small>Minimum quantity: ${product.minQuantity}</small>
      </label>
    </div>
    <label class="field-label">
      Job notes <span class="optional-label">(optional)</span>
      <textarea name="notes" rows="3" maxlength="500"
        placeholder="Add artwork, finishing, or delivery notes">${escapeHtml(configuration.notes || "")}</textarea>
    </label>
    <p class="product-note">${escapeHtml(product.notes || "")}</p>
    <p class="lead-time"><strong>Typical lead time:</strong> ${escapeHtml(product.leadTime || "Confirm with the shop")}</p>
  `;
}
