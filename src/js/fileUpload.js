const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export async function uploadArtwork(file) {
    if (!ALLOWED_TYPES.has(file.type)) {
        throw new Error("Choose a JPG, PNG, WebP, or PDF file.");
    }
    if (file.size > MAX_FILE_SIZE) {
        throw new Error("Each artwork file must be 10 MB or smaller.");
    }

    const cloudinary = window.PRINT_SOLUTIONS_CONFIG?.cloudinary || {};
    if (!cloudinary.cloudName || !cloudinary.uploadPreset) {
        throw new Error("Cloudinary is not configured. Remove the attachment or configure js/config.js before uploading.");
    }

    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", cloudinary.uploadPreset);
    data.append("folder", "print-solutions");

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinary.cloudName)}/auto/upload`;
    const response = await fetch(endpoint, { method: "POST", body: data });
    const result = await response.json();

    if (!response.ok || !result.secure_url) {
        throw new Error(result.error?.message || `Cloudinary upload failed (HTTP ${response.status}).`);
    }

    return {
        name: file.name,
        url: result.secure_url,
        publicId: result.public_id
    };
}
