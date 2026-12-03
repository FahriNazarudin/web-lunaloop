import { all, call, put, takeEvery, takeLatest } from "redux-saga/effects";
import productAPI from "../../api-backend/product-backend";
import { apiProductResponseError, apiProductResponseSuccess } from "./actions";
import {
  ADD_PRODUCT,
  DELETE_PRODUCT,
  GET_PRODUCT,
  GET_PRODUCT_BY_ID,
  REACTIVATE_PRODUCT,
  UPDATE_PRODUCT,
} from "./actionType";

function loadList({ filter }, signal) {
  return productAPI.getProductList(filter, signal);
}

function* loadDetail({ id, includeCategories }, signal) {
  if (!includeCategories) {
    return { product: yield call(productAPI.getProductById, id, signal) };
  }
  const [product, categoryData] = yield all([
    call(productAPI.getProductById, id, signal),
    call(() => productAPI.getCategories(signal).catch(() => null)),
  ]);
  return { product, categories: categoryData?.categories ?? [] };
}

function* readProduct(request, { type, payload }) {
  const controller = new AbortController();
  try {
    const data = yield call(request, payload, controller.signal);
    yield put(apiProductResponseSuccess(type, data, payload.key));
  } catch (error) {
    yield put(
      apiProductResponseError(
        type,
        {
          message: error.message,
          status: error.status,
        },
        payload.key,
      ),
    );
  } finally {
    controller.abort();
  }
}

function* saveProduct(request, { type, payload }) {
  let response;
  try {
    response = yield call(request, payload);
  } catch (error) {
    yield put(apiProductResponseError(type, error.message));
    if (payload.onError) yield call(payload.onError, error);
    return;
  }
  yield put(apiProductResponseSuccess(type, response));
  if (payload.onSuccess) yield call(payload.onSuccess, response);
}

export default function* watchProduct() {
  yield all([
    takeLatest(GET_PRODUCT, readProduct, loadList),
    takeLatest(GET_PRODUCT_BY_ID, readProduct, loadDetail),
    takeEvery(ADD_PRODUCT, saveProduct, ({ data }) =>
      productAPI.createProduct(data),
    ),
    takeEvery(UPDATE_PRODUCT, saveProduct, ({ id, data }) =>
      productAPI.updateProduct(id, data),
    ),
    takeEvery(DELETE_PRODUCT, saveProduct, ({ id }) =>
      productAPI.deleteProduct(id),
    ),
    takeEvery(REACTIVATE_PRODUCT, saveProduct, ({ id }) =>
      productAPI.reactivateProduct(id),
    ),
  ]);
}
