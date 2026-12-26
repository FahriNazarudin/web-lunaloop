import api from "../../utils/api-utils.js";
import * as url from "../url-backend/user-backend-url.js";

const authenticated = { requiresAuth: true };
const userPath = (id) => `${url.URL_USER}/${encodeURIComponent(id)}`;

export const apiGetUserList = ({ page, keyword, signal }) =>
  api.get(url.URL_USER, {
    ...authenticated,
    params: { page, role: "user", keyword },
    signal,
  });
export const apiGetUserById = ({ id, signal }) =>
  api.get(userPath(id), { ...authenticated, signal });
export const apiAddUser = ({ data }) =>
  api.post(url.URL_USER, data, authenticated);
export const apiUpdateUser = ({ id, data }) =>
  api.patch(userPath(id), data, authenticated);
export const apiDeleteUser = ({ id }) =>
  api.delete(userPath(id), authenticated);
