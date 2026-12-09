export function calculatePrice(product, configuration) {
    const quantity = Number(configuration.quantity);
    if (!Number.isInteger(quantity) || quantity < product.minQuantity) {
        return {
            status: "invalid",
            message: `Enter a whole-number quantity of at least ${product.minQuantity}.`
        };
    }

    const material = product.materials.find((option) => option.id === configuration.material);
    const size = product.sizes.find((option) => option.id === configuration.size);
    const finish = product.finishes.find((option) => option.id === configuration.finish);

    if (!material || !size || !finish) {
        return { status: "invalid", message: "Select a valid material, size, and finish." };
    }

    if (!Array.isArray(product.priceTiers) || size.factor === null) {
        return { status: "quote", message: "This configuration needs a custom quote." };
    }

    const tier = product.priceTiers
        .filter((priceTier) => quantity >= priceTier.min)
        .sort((a, b) => b.min - a.min)[0];

    if (!tier || typeof tier.unitPrice !== "number") {
        return { status: "quote", message: "No fixed price is available for this configuration." };
    }

    const unitPrice = tier.unitPrice * material.factor * size.factor + finish.feePerUnit;
    const total = Math.round(unitPrice * quantity * 100) / 100;
    return {
        status: "priced",
        unitPrice: Math.round(unitPrice * 100) / 100,
        total,
        currency: "USD"
    };
}

export function formatCurrency(amount, currency = "USD") {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency
    }).format(amount);
}