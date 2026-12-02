import axios from "axios";

const instance = axios.create({
  baseURL: "/api",
  timeout: 30000,
  withCredentials: true,
});

const unavailable = "Layanan sedang tidak tersedia. Coba lagi sebentar.";

instance.interceptors.response.use(
  ({ data, status }) => {
    if (status === 204) return;
    if (data && typeof data === "object") return data;
    throw Object.assign(new Error(unavailable), { status });
  },
  (error) => {
    if (axios.isCancel(error)) throw error;
    throw Object.assign(
      new Error(error.response?.data?.message || unavailable),
      {
        status: error.response?.status,
      },
    );
  },
);

export function api(path, { body, signal, method = "GET" } = {}) {
  return instance.request({ url: path, method, data: body, signal });
}
