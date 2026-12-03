import axiosInstance, { replaceAccessToken } from "./axios-instance";

const authAPI = {
  getCurrentUser: () => axiosInstance.get("/auth/me", { requiresAuth: true }),
  updateShippingProfile: (body) =>
    axiosInstance.patch("/auth/me", body, { requiresAuth: true }),
  async submitAuth(mode, body) {
    const response = await axiosInstance.post(`/auth/${mode}`, body);
    if (mode === "login" || mode === "register") {
      replaceAccessToken(response);
      return;
    }
    if (mode === "reset-password") replaceAccessToken(null);
    return response;
  },
  async logoutSession() {
    await axiosInstance.post("/auth/logout");
    replaceAccessToken(null);
  },
};

export default authAPI;
