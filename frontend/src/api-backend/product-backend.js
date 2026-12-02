import { api } from "./axios-instance";

export const getCategories = (signal) => api("/categories", { signal });
export const getProducts = (search, signal) =>
  api(`/products${search}`, { signal });
export const getProduct = (id, signal) =>
  api(`/products/${encodeURIComponent(id)}`, { signal });
export const createProduct = (body) =>
  api("/products", { method: "POST", body });
export const productImage = (id) =>
  `/api/products/${encodeURIComponent(id)}/image`;
