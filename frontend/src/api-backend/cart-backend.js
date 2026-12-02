import axiosInstance from "./axios-instance";

const cartAPI = {
  getCart: () => axiosInstance.get("/carts"),
  addCartItem: (body) => axiosInstance.post("/carts", body),
  updateCartItem: (id, body) =>
    axiosInstance.put(`/carts/${encodeURIComponent(id)}`, body),
  deleteCartItem: (id) =>
    axiosInstance.delete(`/carts/${encodeURIComponent(id)}`),
};

export default cartAPI;
