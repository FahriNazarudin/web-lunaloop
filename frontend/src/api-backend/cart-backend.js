import axiosInstance from "./axios-instance";

const authenticated = { requiresAuth: true };

const cartAPI = {
  getCart: () => axiosInstance.get("/carts", authenticated),
  addCartItem: (body) => axiosInstance.post("/carts", body, authenticated),
  updateCartItem: (id, body) =>
    axiosInstance.put(`/carts/${encodeURIComponent(id)}`, body, authenticated),
  deleteCartItem: (id) =>
    axiosInstance.delete(`/carts/${encodeURIComponent(id)}`, authenticated),
};

export default cartAPI;
