import axiosInstance from "./axios-instance";

const authAPI = {
  getSession: (signal) => axiosInstance.get("/auth/me", { signal }),
  submitAuth: (mode, body) => axiosInstance.post(`/auth/${mode}`, body),
  logoutSession: () => axiosInstance.post("/auth/logout"),
};

export default authAPI;
