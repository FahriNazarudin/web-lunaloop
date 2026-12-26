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

const initialState = {
  orderList: {},
  orderById: {},
  shippingRates: {},
  payment: {},
  checkout: {},
  shipping: {},
};

const reads = {
  [GET_ORDER_LIST]: "orderList",
  [GET_ORDER_BY_ID]: "orderById",
  [GET_SHIPPING_RATES]: "shippingRates",
  [VERIFY_PAYMENT]: "payment",
};

function syncOrderList(list, order) {
  if (!list.data?.orders.some(({ id }) => id === order.id)) return list;
  const { paymentStatus, shippingStatus } = order;
  const orders = list.data.orders.map((item) =>
    item.id === order.id ? { ...item, paymentStatus, shippingStatus } : item,
  );
  return { ...list, data: { ...list.data, orders } };
}

export default function orderReducer(state = initialState, { type, payload }) {
  switch (type) {
    case GET_ORDER_LIST:
    case GET_ORDER_BY_ID:
    case GET_SHIPPING_RATES:
    case VERIFY_PAYMENT:
      return { ...state, [reads[type]]: { key: payload.key, isLoading: true } };
    case RESET_ORDER_BY_ID:
      return { ...state, orderById: {} };
    case RESET_SHIPPING_RATES:
      return { ...state, shippingRates: {} };
    case RESET_PAYMENT:
      return { ...state, payment: {} };
    case CHECKOUT:
      if (state.checkout.isLoading) return state;
      return { ...state, checkout: { key: payload.key, isLoading: true } };
    case UPDATE_SHIPPING:
      if (state.shipping.id) return state;
      return { ...state, shipping: { key: payload.key, id: payload.id } };
    case API_ORDER_RESPONSE_SUCCESS:
    case API_ORDER_RESPONSE_ERROR: {
      const { actionType, key, data, error, isLoading = false } = payload;
      if (actionType === CHECKOUT) {
        if (state.checkout.key !== key) return state;
        return { ...state, checkout: error ? { key, error } : {} };
      }
      if (actionType === UPDATE_SHIPPING) {
        if (state.shipping.key !== key) return state;
        return { ...state, shipping: { key, error } };
      }
      const field = reads[actionType];
      if (!field || state[field].key !== key) return state;
      // Preserve the receipt when the subsequent payment check fails.
      if (actionType === GET_ORDER_BY_ID) {
        return {
          ...state,
          orderById: {
            key,
            data: data ?? state.orderById.data,
            error,
            isLoading,
          },
          orderList: data
            ? syncOrderList(state.orderList, data)
            : state.orderList,
        };
      }
      return { ...state, [field]: { key, data, error, isLoading } };
    }
    default:
      return state;
  }
}
