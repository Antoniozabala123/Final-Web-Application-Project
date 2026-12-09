import { submitRequest } from "./api.js";

export async function submitQuoteRequest(request) {
  if (
    !request.notes?.trim() &&
    !request.items.some((item) => item.price?.status === "quote")
  ) {
    throw new Error(
      "Add a note describing the custom specifications you want quoted.",
    );
  }
  return submitRequest({ ...request, type: "quote" });
}
