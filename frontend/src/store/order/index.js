import { createSlice } from "@reduxjs/toolkit";
import { all, call, put, takeLatest, takeLeading } from "redux-saga/effects";
import orderAPI from "../../api-backend/order-backend";
import { getCart } from "../cart/actions";

const order = createSlice({
  name: "order",
  initialState: { orderList: {}, orderDetail: {}, checkout: {}, shipping: {} },
  reducers: {
    getOrders(state, { payload: { key } }) {
      state.orderList = { key, loading: true };
    },
    ordersLoaded(state, { payload }) {
      if (state.orderList.key === payload.key) state.orderList = payload;
    },
    getOrderDetail(state, { payload: { key } }) {
      state.orderDetail = { key, loading: true };
    },
    leaveOrderDetail(state) {
      state.orderDetail = {};
    },
    orderDetailLoaded(state, { payload }) {
      if (state.orderDetail.key !== payload.key) return;
      state.orderDetail = payload;
      if (!payload.data) return;
      const listed = state.orderList.data?.orders.find(
        ({ id }) => id === payload.data.id,
      );
      if (listed) {
        listed.paymentStatus = payload.data.paymentStatus;
        listed.shippingStatus = payload.data.shippingStatus;
      }
    },
    checkoutRequested(state, { payload: { key } }) {
      state.checkout = { key, loading: true };
    },
    checkoutFailed(state, { payload }) {
      state.checkout = payload;
    },
    checkoutFinished(state) {
      state.checkout = {};
    },
    changeShipping(state, { payload: { key, id } }) {
      state.shipping = { key, id };
    },
    shippingFinished(state, { payload }) {
      if (state.shipping.key === payload.key) state.shipping = payload;
    },
  },
});

export const {
  getOrders,
  getOrderDetail,
  leaveOrderDetail,
  checkoutRequested,
  changeShipping,
} = order.actions;
const {
  ordersLoaded,
  orderDetailLoaded,
  checkoutFailed,
  checkoutFinished,
  shippingFinished,
} = order.actions;
export default order.reducer;

function* loadOrders({ payload: { admin, page, key, keyword } }) {
  const controller = new AbortController();
  try {
    const data = yield call(
      orderAPI.list,
      admin,
      page,
      controller.signal,
      keyword,
    );
    yield put(ordersLoaded({ key, data }));
  } catch (error) {
    yield put(ordersLoaded({ key, error: error.message }));
  } finally {
    controller.abort();
  }
}

function* loadOrderDetail({ type, payload }) {
  if (type === leaveOrderDetail.type) return;
  const { id, key } = payload;
  const controller = new AbortController();
  let data;
  try {
    data = yield call(orderAPI.get, id, controller.signal);
    yield put(orderDetailLoaded({ key, data, loading: true }));
    data = yield call(orderAPI.refresh, id, controller.signal);
    yield put(orderDetailLoaded({ key, data }));
  } catch (error) {
    yield put(orderDetailLoaded({ key, data, error: error.message }));
  } finally {
    controller.abort();
  }
}

function* checkout({ payload: { key, itemIds, shipping, onSuccess } }) {
  try {
    const order = yield call(orderAPI.checkout, itemIds, shipping);
    yield put(getCart());
    yield call(onSuccess, order);
    yield put(checkoutFinished());
  } catch (error) {
    if (error.status === 409) yield put(getCart());
    yield put(checkoutFailed({ key, error: error.message }));
  }
}

function* updateShipping({ payload: { id, status, key, onSuccess } }) {
  try {
    yield call(orderAPI.updateShipping, id, status);
    yield put(shippingFinished({ key }));
    yield call(onSuccess);
  } catch (error) {
    yield put(shippingFinished({ key, error: error.message }));
  }
}

export function* orderSaga() {
  yield all([
    takeLatest(getOrders.type, loadOrders),
    takeLatest([getOrderDetail.type, leaveOrderDetail.type], loadOrderDetail),
    takeLeading(checkoutRequested.type, checkout),
    takeLeading(changeShipping.type, updateShipping),
  ]);
}
