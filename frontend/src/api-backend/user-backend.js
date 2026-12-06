import axiosInstance from "./axios-instance";

const base = "/admin/users";
const authenticated = { requiresAuth: true };
const userPath = (id) => `${base}/${encodeURIComponent(id)}`;

export const userAPI = {
  list: ({ page, keyword }, signal) =>
    axiosInstance.get(base, {
      ...authenticated,
      params: { page, role: "user", keyword },
      signal,
    }),
  get: (id, signal) =>
    axiosInstance.get(userPath(id), { ...authenticated, signal }),
  create: (data) => axiosInstance.post(base, data, authenticated),
  update: (id, data) => axiosInstance.patch(userPath(id), data, authenticated),
  remove: (id) => axiosInstance.delete(userPath(id), authenticated),
};
