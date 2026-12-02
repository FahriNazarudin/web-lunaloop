import axiosInstance from "./axios-instance";

const authenticated = { requiresAuth: true };

const productAPI = {
  getProductList: (
    { page, page_size, sort_by, sort_order, keyword, is_active } = {},
    signal,
  ) => {
    const params = { page, page_size, sort_by, sort_order, keyword, is_active };
    return axiosInstance.get("/products", { params, signal });
  },
  getCategories: (signal) => axiosInstance.get("/categories", { signal }),
  getProductById: (id, signal) =>
    axiosInstance.get(`/products/${encodeURIComponent(id)}`, { signal }),
  createProduct: (body) => axiosInstance.post("/products", body, authenticated),
  updateProduct: (id, body) =>
    axiosInstance.put(
      `/products/${encodeURIComponent(id)}`,
      body,
      authenticated,
    ),
  deleteProduct: (id) =>
    axiosInstance.delete(`/products/${encodeURIComponent(id)}`, authenticated),
};

export default productAPI;
export const productImage = (id) =>
  `/api/products/${encodeURIComponent(id)}/image`;
