import api from "../../utils/api-utils.js";
import * as url from "../url-backend/admin-backend-url.js";

export const apiGetDashboard = ({ signal }) =>
  api.get(url.URL_DASHBOARD, { requiresAuth: true, signal });
