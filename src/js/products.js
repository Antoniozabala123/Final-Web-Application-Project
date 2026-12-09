export const products = [
    {
        id: 1,
        name: "Etiquetas y stickers",
        image: "../image/products sticker/sticker business.jpg",
        description: "Etiquetas y stickers personalizados para productos, empaques y promociones.",
        pricing: "quote",
        sizes: ["5 x 5 cm", "7 x 7 cm", "10 x 10 cm"],
        materials: ["Vinilo", "Papel adhesivo", "Transparente"]
    },
    {
        id: 2,
        name: "Tarjetas de presentación",
        image: "../image/products sticker/tarjeta.jpg",
        description: "Tarjetas profesionales para presentar tu negocio y conectar con tus clientes.",
        pricing: "fixed",
        sizes: ["Estándar", "Personalizado"],
        materials: ["Mate", "Brillante"]
    },
    {
        id: 3,
        name: "Bolsas personalizadas",
        image: "../image/products sticker/Bolsas personalizadas.jpg",
        description: "Bolsas impresas con el diseño y la identidad de tu marca.",
        pricing: "quote",
        sizes: ["Pequeña", "Mediana", "Grande"],
        materials: ["Papel", "Kraft", "Personalizado"]
    },
    {
        id: 4,
        name: "Flyers y volantes",
        image: "../image/products sticker/Volantes.jpg",
        description: "Material publicitario para promocionar productos, servicios y eventos.",
        pricing: "fixed",
        sizes: ["Media carta", "Carta", "Personalizado"],
        materials: ["Mate", "Brillante"]
    },
    {
        id: 5,
        name: "Banners y carteles",
        image: "../image/products sticker/banner.jpg",
        description: "Impresiones de gran formato para publicidad, eventos y negocios.",
        pricing: "quote",
        sizes: ["Pequeño", "Mediano", "Grande"],
        materials: ["Lona", "Vinilo", "Personalizado"]
    },
    {
        id: 6,
        name: "Cajas y empaques",
        image: "../image/products sticker/Postal Boxes.jpg",
        description: "Empaques personalizados para proteger y presentar tus productos.",
        pricing: "quote",
        sizes: ["Pequeña", "Mediana", "Grande"],
        materials: ["Cartón", "Kraft", "Personalizado"]
    }
];

const productSelect = document.querySelector("#product");
const sizeSelect = document.querySelector("#size");
const materialSelect = document.querySelector("#material");

function populateOptionsForProduct(productName) {
    const found = products.find((p) => p.name === productName);

    if (!sizeSelect || !materialSelect) return;

    if (!found) {
        sizeSelect.innerHTML = `<option value="">Selecciona tamaño</option>`;
        materialSelect.innerHTML = `<option value="">Selecciona material</option>`;
        return;
    }

    sizeSelect.innerHTML = found.sizes
        .map((size) => `<option value="${size}">${size}</option>`)
        .join("");

    materialSelect.innerHTML = found.materials
        .map((mat) => `<option value="${mat}">${mat}</option>`)
        .join("");
}

// Cuando cambia el producto en el <select> del formulario
productSelect?.addEventListener("change", (e) => {
    populateOptionsForProduct(e.target.value);
});

// Cuando el usuario hace clic en "Solicitar cotización" en cualquiera de las 6 tarjetas
document.querySelectorAll(".btn-product[data-product]").forEach((btn) => {
    btn.addEventListener("click", () => {
        const selectedName = btn.dataset.product;
        if (productSelect) {
            productSelect.value = selectedName;
        }
        populateOptionsForProduct(selectedName);
    });
});

// Si la URL viene con ?id=1, ?id=2, etc., selecciona ese producto al cargar
const params = new URLSearchParams(window.location.search);
const initialId = Number(params.get("id"));
if (initialId && productSelect) {
    const matchById = products.find((p) => p.id === initialId);
    if (matchById) {
        productSelect.value = matchById.name;
        populateOptionsForProduct(matchById.name);
    }
}
