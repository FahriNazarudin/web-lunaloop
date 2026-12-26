import {
  API_ORDER_RESPONSE_ERROR,
  API_ORDER_RESPONSE_SUCCESS,
  CHECKOUT,
  GET_ORDER_BY_ID,
  GET_ORDER_LIST,
  GET_SHIPPING_RATES,
  RESET_ORDER_BY_ID,
  RESET_PAYMENT,
  RESET_SHIPPING_RATES,
  UPDATE_SHIPPING,
  VERIFY_PAYMENT,
} from "./action-types.js";

export const apiOrderResponseSuccess = (
  actionType,
  data,
  key,
  isLoading = false,
) => ({
  type: API_ORDER_RESPONSE_SUCCESS,
  payload: { actionType, data, key, isLoading },
});

export const apiOrderResponseError = (actionType, error, key) => ({
  type: API_ORDER_RESPONSE_ERROR,
  payload: { actionType, error, key },
});

export const getOrderList = (payload) => ({ type: GET_ORDER_LIST, payload });
export const getOrderById = ({ id, key }) => ({
  type: GET_ORDER_BY_ID,
  payload: { id, key },
});
export const resetOrderById = () => ({ type: RESET_ORDER_BY_ID });
export const getShippingRates = ({ itemIds, key }) => ({
  type: GET_SHIPPING_RATES,
  payload: { itemIds, key },
});
export const resetShippingRates = () => ({ type: RESET_SHIPPING_RATES });
export const verifyPayment = ({ id, key, retries = 3 }) => ({
  type: VERIFY_PAYMENT,
  payload: { id, key, retries },
});
export const resetPayment = () => ({ type: RESET_PAYMENT });
export const checkout = (payload) => ({ type: CHECKOUT, payload });
export const updateShipping = (payload) => ({ type: UPDATE_SHIPPING, payload });
