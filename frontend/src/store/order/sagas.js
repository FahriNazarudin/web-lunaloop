import {
  all,
  call,
  delay,
  put,
  takeLatest,
  takeLeading,
} from "redux-saga/effects";
import {
  apiCheckout,
  apiGetOrderById,
  apiGetOrderList,
  apiGetShippingRates,
  apiRefreshPayment,
  apiUpdateShipping,
} from "../../helpers/api/order-backend.js";
import { getCart } from "../cart/actions.js";
import {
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
import { apiOrderResponseError, apiOrderResponseSuccess } from "./actions.js";

function* loadOrderById({ id, key, signal }) {
  const order = yield call(apiGetOrderById, { id, signal });
  yield put(apiOrderResponseSuccess(GET_ORDER_BY_ID, order, key, true));
  return yield call(apiRefreshPayment, { id, signal });
}

function* checkPayment({ id, retries, signal }) {
  let order = yield call(apiRefreshPayment, { id, signal });
  while (order.paymentStatus === "pending" && retries > 0) {
    yield delay(1500);
    retries -= 1;
    order = yield call(apiRefreshPayment, { id, signal });
  }
  return order;
}

function* readOrder(request, { type, payload }) {
  // A reset cancels the previous task without starting another request.
  if (!payload) return;
  const controller = new AbortController();
  try {
    const data = yield call(request, { ...payload, signal: controller.signal });
    yield put(apiOrderResponseSuccess(type, data, payload.key));
  } catch (error) {
    yield put(apiOrderResponseError(type, error.message, payload.key));
  } finally {
    controller.abort();
  }
}

function* checkout({ type, payload: { key, itemIds, shipping, onSuccess } }) {
  try {
    const order = yield call(apiCheckout, { itemIds, shipping });
    yield put(getCart());
    if (onSuccess) yield call(onSuccess, order);
    yield put(apiOrderResponseSuccess(type, null, key));
  } catch (error) {
    if (error.status === 409) yield put(getCart());
    yield put(apiOrderResponseError(type, error.message, key));
  }
}

function* updateShipping({
  type,
  payload: { key, id, shippingStatus, onSuccess },
}) {
  try {
    yield call(apiUpdateShipping, { id, shippingStatus });
    yield put(apiOrderResponseSuccess(type, null, key));
    if (onSuccess) yield call(onSuccess);
  } catch (error) {
    yield put(apiOrderResponseError(type, error.message, key));
  }
}

export default function* orderSaga() {
  yield all([
    takeLatest(GET_ORDER_LIST, readOrder, apiGetOrderList),
    takeLatest([GET_ORDER_BY_ID, RESET_ORDER_BY_ID], readOrder, loadOrderById),
    takeLatest(
      [GET_SHIPPING_RATES, RESET_SHIPPING_RATES],
      readOrder,
      apiGetShippingRates,
    ),
    takeLatest([VERIFY_PAYMENT, RESET_PAYMENT], readOrder, checkPayment),
    takeLeading(CHECKOUT, checkout),
    takeLeading(UPDATE_SHIPPING, updateShipping),
  ]);
}
