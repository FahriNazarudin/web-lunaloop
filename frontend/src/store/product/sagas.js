import { all, call, put, spawn, takeEvery } from "redux-saga/effects";
import productAPI from "../../api-backend/product-backend";
import { apiProductResponseError, apiProductResponseSuccess } from "./actions";
import {
  ADD_PRODUCT,
  DELETE_PRODUCT,
  GET_PRODUCT,
  GET_PRODUCT_BY_ID,
  UPDATE_PRODUCT,
} from "./actionType";

function* readProduct(requests, { type, payload }) {
  requests.get(type)?.abort();
  const controller = new AbortController();
  requests.set(type, controller);

  const { signal } = controller;
  const { filter, id, onError } = payload;
  try {
    const data =
      type === GET_PRODUCT
        ? yield call(productAPI.getProductList, filter, signal)
        : yield call(productAPI.getProductById, id, signal);
    if (!signal.aborted) yield put(apiProductResponseSuccess(type, data));
  } catch (error) {
    if (signal.aborted) return;
    yield put(apiProductResponseError(type, error.message));
    if (typeof onError === "function") {
      yield spawn(onError, error);
    }
  } finally {
    if (requests.get(type) === controller) requests.delete(type);
    controller.abort();
  }
}

function createProduct({ data, files }) {
  if (data instanceof FormData && !files) return productAPI.createProduct(data);

  const image = Array.isArray(files) ? files[0] : files;
  const fields = data instanceof FormData ? data : Object.entries(data);
  const body = new FormData();
  for (const [name, value] of fields) {
    body.append(name, value);
  }
  if (image) body.set("image", image);
  return productAPI.createProduct(body);
}

function* saveProduct(request, { type, payload }) {
  let response;
  try {
    response = yield call(request, payload);
  } catch (error) {
    yield put(apiProductResponseError(type, error.message));
    return;
  }

  yield put(apiProductResponseSuccess(type, response));
  if (typeof payload.onSuccess === "function") {
    const args = type === ADD_PRODUCT ? [response.id] : [];
    yield spawn(payload.onSuccess, ...args);
  }
}

export function* watchProduct() {
  const requests = new Map();
  yield all([
    takeEvery([GET_PRODUCT, GET_PRODUCT_BY_ID], readProduct, requests),
    takeEvery(ADD_PRODUCT, saveProduct, createProduct),
    takeEvery(UPDATE_PRODUCT, saveProduct, ({ data }) =>
      productAPI.updateProduct(data.id, data),
    ),
    takeEvery(DELETE_PRODUCT, saveProduct, ({ data, id }) =>
      productAPI.deleteProduct(id ?? data?.id),
    ),
  ]);
}

export default watchProduct;
