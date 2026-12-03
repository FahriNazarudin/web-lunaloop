import axiosInstance from "./axios-instance";

const authenticated = { requiresAuth: true };

const orderAPI = {
  checkout: () => axiosInstance.post("/orders/checkout", null, authenticated),
  list: (admin, page, signal) =>
    axiosInstance.get(admin ? "/admin/orders" : "/orders", {
      ...authenticated,
      params: { page },
      signal,
    }),
  get: (id, signal) =>
    axiosInstance.get(`/orders/${encodeURIComponent(id)}`, {
      ...authenticated,
      signal,
    }),
  refresh: (id, signal) =>
    axiosInstance.post(
      `/orders/${encodeURIComponent(id)}/payment-status`,
      null,
      {
        ...authenticated,
        signal,
      },
    ),
  updateShipping: (id, shippingStatus) =>
    axiosInstance.patch(
      `/admin/orders/${encodeURIComponent(id)}/shipping`,
      { shippingStatus },
      authenticated,
    ),
};

export default orderAPI;
