import { all, call, put, takeEvery, takeLatest } from "redux-saga/effects";
import {
  apiAddProduct,
  apiDeleteProduct,
  apiGetCategories,
  apiGetProductById,
  apiGetProductList,
  apiReactivateProduct,
  apiUpdateProduct,
} from "../../helpers/api/product-backend.js";
import {
  apiProductResponseError,
  apiProductResponseSuccess,
} from "./actions.js";
import {
  ADD_PRODUCT,
  DELETE_PRODUCT,
  GET_PRODUCT_LIST,
  GET_PRODUCT_BY_ID,
  REACTIVATE_PRODUCT,
  UPDATE_PRODUCT,
} from "./action-types.js";

function* loadDetail({ id, includeCategories, signal }) {
  if (!includeCategories) {
    return { product: yield call(apiGetProductById, { id, signal }) };
  }
  const [product, categoryData] = yield all([
    call(apiGetProductById, { id, signal }),
    call(() => apiGetCategories({ signal }).catch(() => null)),
  ]);
  return { product, categories: categoryData?.categories ?? [] };
}

function* readProduct(request, { type, payload }) {
  const controller = new AbortController();
  try {
    const data = yield call(request, { ...payload, signal: controller.signal });
    yield put(apiProductResponseSuccess(type, data, payload.key));
  } catch (error) {
    yield put(
      apiProductResponseError(
        type,
        { message: error.message, status: error.status },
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

export default function* productSaga() {
  yield all([
    takeLatest(GET_PRODUCT_LIST, readProduct, apiGetProductList),
    takeLatest(GET_PRODUCT_BY_ID, readProduct, loadDetail),
    takeEvery(ADD_PRODUCT, saveProduct, apiAddProduct),
    takeEvery(UPDATE_PRODUCT, saveProduct, apiUpdateProduct),
    takeEvery(DELETE_PRODUCT, saveProduct, apiDeleteProduct),
    takeEvery(REACTIVATE_PRODUCT, saveProduct, apiReactivateProduct),
  ]);
}
