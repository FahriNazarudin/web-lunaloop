import api from "../../utils/api-utils.js";
import * as url from "../url-backend/cart-backend-url.js";

const authenticated = { requiresAuth: true };
const itemPath = (id) => `${url.URL_CART}/${encodeURIComponent(id)}`;

export const apiGetCart = () => api.get(url.URL_CART, authenticated);
export const apiAddCartItem = ({ productId, categoryId, quantity }) =>
  api.post(url.URL_CART, { productId, categoryId, quantity }, authenticated);
export const apiUpdateCartItem = ({ id, quantity }) =>
  api.put(itemPath(id), { quantity }, authenticated);
export const apiDeleteCartItem = ({ id }) =>
  api.delete(itemPath(id), authenticated);
