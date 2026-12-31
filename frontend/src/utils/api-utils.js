import axios from "axios";
import { URL_REFRESH_TOKEN } from "../helpers/url-backend/auth-backend-url.js";
import {
  accessTokenTimeLeft,
  getAccessToken,
  refreshTimeLeft,
  removeAccessToken,
  saveAccessToken,
} from "./access-token.js";

const instance = axios.create({
  baseURL: "/api",
  timeout: 30000,
  withCredentials: true,
  paramsSerializer: {
    serialize: (params) =>
      Object.entries(params)
        .filter(([, value]) => value !== undefined && value !== "")
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
        )
        .join("&"),
  },
});

const unavailable = "Layanan sedang tidak tersedia. Coba lagi sebentar.";
let pendingRefresh;

export function replaceAccessToken(credentials) {
  pendingRefresh = undefined;
  if (credentials) saveAccessToken(credentials);
  else removeAccessToken();
}

function waitForVisibility(timeout) {
  return new Promise((resolve) => {
    const timer = setTimeout(done, timeout);
    function done() {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", done);
      resolve();
    }
    document.addEventListener("visibilitychange", done);
  });
}

async function requestRefresh() {
  const initialToken = getAccessToken();
  while (document.hidden && refreshTimeLeft() > 0) {
    await waitForVisibility(refreshTimeLeft());
  }
  if (!refreshTimeLeft() || !getAccessToken()) {
    throw Object.assign(new Error("Silakan masuk kembali."), { status: 401 });
  }
  if (getAccessToken() !== initialToken) throw new axios.CanceledError();
  return instance.post(URL_REFRESH_TOKEN);
}

export function refreshAccessToken() {
  if (pendingRefresh) return pendingRefresh;
  const request = requestRefresh()
    .then((credentials) => {
      if (pendingRefresh !== request) throw new axios.CanceledError();
      saveAccessToken(credentials);
      return credentials;
    })
    .catch((error) => {
      if (pendingRefresh !== request) throw new axios.CanceledError();
      if (error.status === 401) removeAccessToken();
      throw error;
    })
    .finally(() => {
      if (pendingRefresh === request) pendingRefresh = undefined;
    });
  pendingRefresh = request;
  return request;
}

instance.interceptors.request.use(async (config) => {
  if (!config.requiresAuth && !config.optionalAuth) return config;
  const stored = getAccessToken();
  if (config.optionalAuth && !stored) return config;
  try {
    const token =
      stored && accessTokenTimeLeft() > 5000
        ? stored
        : (await refreshAccessToken()).accessToken;
    config.headers.set("Authorization", `Bearer ${token}`);
  } catch (error) {
    if (!config.optionalAuth || error.status !== 401) throw error;
  }
  return config;
});

instance.interceptors.response.use(
  ({ data, status }) => {
    if (status === 204) return;
    if (data && typeof data === "object") return data;
    throw Object.assign(new Error(unavailable), { status });
  },
  (error) => {
    if (axios.isCancel(error)) throw error;
    const { response } = error;
    if (!response && error.status) throw error;
    throw Object.assign(new Error(response?.data?.message || unavailable), {
      status: response?.status,
      field: response?.data?.field,
    });
  },
);

export default instance;
