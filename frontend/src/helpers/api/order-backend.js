import api from "../../utils/api-utils.js";
import * as url from "../url-backend/order-backend-url.js";

const authenticated = { requiresAuth: true };
const orderPath = (id) => `${url.URL_ORDER}/${encodeURIComponent(id)}`;

export const apiGetShippingRates = ({ itemIds, signal }) =>
  api.post(url.URL_SHIPPING_RATES, { itemIds }, { ...authenticated, signal });

export const apiCheckout = ({ itemIds, shipping }) =>
  api.post(url.URL_CHECKOUT, { itemIds, shipping }, authenticated);

export const apiGetOrderList = ({ admin, page, keyword, signal }) =>
  api.get(admin ? url.URL_ADMIN_ORDER : url.URL_ORDER, {
    ...authenticated,
    params: { page, keyword: admin && keyword ? keyword : undefined },
    signal,
  });

export const apiGetOrderById = ({ id, signal }) =>
  api.get(orderPath(id), { ...authenticated, signal });

export const apiRefreshPayment = ({ id, signal }) =>
  api.post(`${orderPath(id)}/payment-status`, null, {
    ...authenticated,
    signal,
  });

export const apiUpdateShipping = ({ id, shippingStatus }) =>
  api.patch(
    `${url.URL_ADMIN_ORDER}/${encodeURIComponent(id)}/shipping`,
    { shippingStatus },
    authenticated,
  );
