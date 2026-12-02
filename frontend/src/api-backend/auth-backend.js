import { api } from "./axios-instance";

export const getSession = (signal) => api("/auth/me", { signal });
export const submitAuth = (mode, body) =>
  api(`/auth/${mode}`, { method: "POST", body });
export const logoutSession = () => api("/auth/logout", { method: "POST" });
