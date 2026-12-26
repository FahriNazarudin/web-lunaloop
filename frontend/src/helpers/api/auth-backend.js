import api, { replaceAccessToken } from "../../utils/api-utils.js";
import * as url from "../url-backend/auth-backend-url.js";

export const apiGetCurrentUser = () =>
  api.get(url.URL_CURRENT_USER, { requiresAuth: true });

export const apiUpdateProfile = ({ data }) =>
  api.patch(url.URL_CURRENT_USER, data, { requiresAuth: true });

export async function apiSubmitAuth({ mode, fields }) {
  const response = await api.post(`${url.URL_AUTH}/${mode}`, fields);
  if (mode === "login" || mode === "register") {
    replaceAccessToken(response);
    return;
  }
  if (mode === "reset-password") replaceAccessToken(null);
  return response;
}

export async function apiLogout() {
  await api.post(url.URL_LOGOUT);
  replaceAccessToken(null);
}
