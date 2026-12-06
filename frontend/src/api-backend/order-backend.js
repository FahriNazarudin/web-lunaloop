import axiosInstance from "./axios-instance";

const authenticated = { requiresAuth: true };

const orderAPI = {
  checkout: (itemIds) =>
    axiosInstance.post("/orders/checkout", { itemIds }, authenticated),
  list: (admin, page, signal, keyword) =>
    axiosInstance.get(admin ? "/admin/orders" : "/orders", {
      ...authenticated,
      params: { page, keyword: admin && keyword ? keyword : undefined },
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
