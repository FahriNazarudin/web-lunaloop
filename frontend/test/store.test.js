import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import api, { replaceAccessToken } from "../src/utils/api-utils.js";
import reducer from "../src/store/root-reducer.js";
import rootSaga from "../src/store/root-saga.js";
import {
  addCartItem,
  checkout,
  getDashboard,
  getOrderById,
  getProductList,
  getShippingRates,
  getUserList,
  resetPayment,
  sendContact,
  sessionRequested,
  updateProfile,
  updateUser,
  verifyPayment,
} from "../src/store/actions.js";
import { selectDashboard } from "../src/store/admin/selector.js";
import { selectCurrentUser } from "../src/store/auth/selector.js";
import { selectCart } from "../src/store/cart/selector.js";
import { selectContact } from "../src/store/contact/selector.js";
import {
  selectCheckout,
  selectOrderById,
  selectPayment,
  selectShippingRates,
} from "../src/store/order/selector.js";
import { selectProductList } from "../src/store/product/selector.js";
import {
  selectUserList,
  selectUserSaving,
} from "../src/store/user/selector.js";

// Exercise the real watchers, URL construction and Axios interceptors without a server.
function setup(t, respond) {
  const saga = createSagaMiddleware();
  const store = configureStore({ reducer, middleware: () => [saga] });
  const task = saga.run(rootSaga);
  const adapter = api.defaults.adapter;
  const requests = [];
  replaceAccessToken({ accessToken: "test", expiresIn: 3600 });
  api.defaults.adapter = async (config) => {
    requests.push(config);
    const data = await respond(config);
    return { config, status: data === undefined ? 204 : 200, data };
  };
  t.after(() => {
    task.cancel();
    api.defaults.adapter = adapter;
    replaceAccessToken(null);
  });
  return {
    dispatch: store.dispatch,
    select: (selector) => selector(store.getState()),
    requests,
  };
}

test("catalog maps filter names, keeps false and aborts the previous search", async (t) => {
  const first = Promise.withResolvers();
  const { dispatch, select, requests } = setup(t, ({ params }) =>
    params.page === 1 ? first.promise : { products: [{ id: "new" }] },
  );
  dispatch(getProductList({ key: "a", page: 1 }));
  await setImmediate();
  dispatch(
    getProductList({
      key: "b",
      page: 2,
      pageSize: 10,
      keyword: "A & B",
      isActive: false,
    }),
  );
  assert.equal(select(selectProductList).isLoading, true);
  first.resolve({ products: [] });
  await setImmediate();
  assert.equal(requests[0].signal.aborted, true);
  assert.equal(
    api.getUri(requests[1]),
    "/api/products?page=2&page_size=10&keyword=A%20%26%20B&is_active=false",
  );
  assert.deepEqual(select(selectProductList).data.products, [{ id: "new" }]);
});

test("contact handles an error, then a successful empty response", async (t) => {
  const { dispatch, select, requests } = setup(t, () => {
    if (requests.length === 1)
      throw { response: { status: 503, data: { message: "Retry" } } };
  });
  const data = { name: "Ari", email: "ari@example.org", message: "Hello" };
  const onSuccess = t.mock.fn();
  dispatch(sendContact({ data, onSuccess }));
  await setImmediate();
  assert.equal(select(selectContact).error, "Retry");
  dispatch(sendContact({ data, onSuccess }));
  assert.equal(select(selectContact).saving, true);
  await setImmediate();
  assert.equal(requests[1].url, "/contact");
  assert.deepEqual(JSON.parse(requests[1].data), data);
  assert.equal(onSuccess.mock.callCount(), 1);
  assert.deepEqual(select(selectContact), {
    isSuccess: true,
    saving: false,
    error: "",
  });
});

test("profile edits preserve the session and queued cart operations", async (t) => {
  const user = { id: "u", name: "Ari", role: "user" };
  const item = { productId: "p", categoryId: "c", quantity: 1 };
  const { dispatch, select, requests } = setup(t, ({ url, method, data }) => {
    if (url === "/auth/me") return { ...user, ...JSON.parse(data ?? "{}") };
    if (url === "/carts" && method === "get") return { items: [] };
    if (url === "/carts") return { id: "i", ...JSON.parse(data) };
  });
  dispatch(sessionRequested());
  await setImmediate();
  dispatch(updateProfile({ data: { name: "Rina" } }));
  dispatch(addCartItem({ data: item }));
  await setImmediate();
  assert.equal(requests[0].headers.get("Authorization"), "Bearer test");
  assert.equal(select(selectCurrentUser).name, "Rina");
  assert.deepEqual(select(selectCart).items, [{ id: "i", ...item }]);
  assert.equal(select(selectCart).saving, false);
});

test("admin requests keep the user filter and send only changed fields", async (t) => {
  const { dispatch, select, requests } = setup(t, ({ url }) =>
    url === "/admin/dashboard" ? { count: 1 } : { users: [] },
  );
  dispatch(getDashboard({ key: "dashboard" }));
  dispatch(getUserList({ key: "customers", page: 2, keyword: "Dina" }));
  await setImmediate();
  assert.equal(select(selectDashboard).data.count, 1);
  assert.deepEqual(select(selectUserList).data.users, []);
  assert.deepEqual(requests.find((r) => r.url === "/admin/users").params, {
    page: 2,
    role: "user",
    keyword: "Dina",
  });
  dispatch(updateUser({ id: "u/1", data: { name: "Dina" } }));
  assert.equal(select(selectUserSaving), true);
  await setImmediate();
  const last = requests.at(-1);
  assert.equal(last.method, "patch");
  assert.equal(last.url, "/admin/users/u%2F1");
  assert.deepEqual(JSON.parse(last.data), { name: "Dina" });
  assert.equal(select(selectUserSaving), false);
});

test("receipt remains readable when refreshing payment fails, leaving cancels verification", async (t) => {
  const payment = Promise.withResolvers();
  const { dispatch, select, requests } = setup(t, ({ method }) => {
    if (method === "get") return { id: "order", paymentStatus: "pending" };
    if (requests.length === 2)
      throw { response: { status: 502, data: { message: "Retry" } } };
    return payment.promise;
  });
  dispatch(getOrderById({ key: "detail", id: "order" }));
  await setImmediate();
  assert.equal(select(selectOrderById).data.id, "order");
  assert.equal(select(selectOrderById).error, "Retry");
  assert.equal(select(selectOrderById).isLoading, false);
  dispatch(verifyPayment({ key: "confirmation", id: "order" }));
  await setImmediate();
  dispatch(resetPayment());
  assert.equal(requests.at(-1).signal.aborted, true);
  payment.resolve({ paymentStatus: "paid" });
  await setImmediate();
  assert.deepEqual(select(selectPayment), {});
});

test("shipping quote and checkout keep separate state and ignore double submissions", async (t) => {
  const rate = { service: "POS", cost: 12000 };
  const itemIds = ["i"];
  const { dispatch, select, requests } = setup(t, ({ url }) =>
    url === "/orders/shipping" ? { options: [rate] } : { id: "order" },
  );
  dispatch(getShippingRates({ key: "quote", itemIds }));
  await setImmediate();
  assert.deepEqual(select(selectShippingRates).rate, rate);
  const onSuccess = t.mock.fn();
  const shipping = { ...rate, total: "112000", quantity: 1 };
  dispatch(checkout({ key: "cart", itemIds, shipping, onSuccess }));
  dispatch(checkout({ key: "duplicate", itemIds, shipping, onSuccess }));
  await setImmediate();
  assert.equal(requests.length, 2);
  assert.equal(requests[1].url, "/orders/checkout");
  assert.deepEqual(JSON.parse(requests[1].data), { itemIds, shipping });
  assert.equal(onSuccess.mock.callCount(), 1);
  assert.deepEqual(select(selectCheckout), {});
});
