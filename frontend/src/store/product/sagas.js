import {
  all,
  call,
  put,
  spawn,
  takeEvery,
  takeLatest,
} from "redux-saga/effects";
import productAPI from "../../api-backend/product-backend";
import { apiProductResponseError, apiProductResponseSuccess } from "./actions";
import {
  ADD_PRODUCT,
  DELETE_PRODUCT,
  GET_PRODUCT,
  GET_PRODUCT_BY_ID,
  UPDATE_PRODUCT,
} from "./actionType";

function* getProductList({ type, payload: { filter } }) {
  const controller = new AbortController();
  try {
    const data = yield call(
      productAPI.getProductList,
      filter,
      controller.signal
    );
    yield put(apiProductResponseSuccess(type, data));
  } catch (error) {
    yield put(apiProductResponseError(type, error.message));
  } finally {
    controller.abort();
  }
}

function* getProductById({ type, payload: { id, onError } }) {
  const controller = new AbortController();
  try {
    const data = yield call(productAPI.getProductById, id, controller.signal);
    yield put(apiProductResponseSuccess(type, data));
  } catch (error) {
    yield put(apiProductResponseError(type, error.message));
    if (typeof onError === "function") {
      yield spawn(onError, error);
    }
  } finally {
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
  yield all([
    takeLatest(GET_PRODUCT, getProductList),
    takeLatest(GET_PRODUCT_BY_ID, getProductById),
    takeEvery(ADD_PRODUCT, saveProduct, createProduct),
    takeEvery(UPDATE_PRODUCT, saveProduct, ({ data }) =>
      productAPI.updateProduct(data.id, data)
    ),
    takeEvery(DELETE_PRODUCT, saveProduct, ({ data, id }) =>
      productAPI.deleteProduct(id ?? data?.id)
    ),
  ]);
}

export default watchProduct;
