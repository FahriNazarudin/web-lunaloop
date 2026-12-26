import { channel } from "redux-saga";
import {
  all,
  call,
  cancel,
  fork,
  put,
  select,
  spawn,
  take,
  takeEvery,
} from "redux-saga/effects";
import {
  apiAddCartItem,
  apiDeleteCartItem,
  apiGetCart,
  apiUpdateCartItem,
} from "../../helpers/api/cart-backend.js";
import { selectSession } from "../auth/selector.js";
import { selectCart } from "./selector.js";
import {
  API_AUTH_RESPONSE_ERROR,
  API_AUTH_RESPONSE_SUCCESS,
} from "../auth/action-types.js";
import {
  apiCartResponseError,
  apiCartResponseSuccess,
  getCart,
  setCartSession,
} from "./actions.js";
import {
  ADD_CART_ITEM,
  DELETE_CART_ITEM,
  GET_CART,
  SET_CART_SESSION,
  UPDATE_CART_ITEM,
} from "./action-types.js";

function* syncCartSession() {
  const session = yield select(selectSession);
  const { userId } = yield select(selectCart);
  const nextUserId = session.user?.role === "user" ? session.user.id : null;
  if (!session.loading && userId !== nextUserId) {
    yield put(setCartSession(nextUserId));
  }
}

function* loadItems() {
  const { items } = yield call(apiGetCart);
  return items;
}

function* addItem({ data }) {
  return yield call(apiAddCartItem, data);
}

function* updateItem({ item, quantity }) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new Error("Jumlah produk tidak valid.");
  }
  return yield call(apiUpdateCartItem, { id: item.id, quantity });
}

function* removeItem({ item }) {
  yield call(apiDeleteCartItem, { id: item.id });
  return null;
}

const mutations = {
  [ADD_CART_ITEM]: addItem,
  [UPDATE_CART_ITEM]: updateItem,
  [DELETE_CART_ITEM]: removeItem,
};

function* changeItems({ type, payload }) {
  const { items } = yield select(selectCart);
  const { productId, categoryId } = payload.data ?? payload.item;
  const index = items.findIndex(
    (item) => item.productId === productId && item.categoryId === categoryId,
  );
  const item = yield call(mutations[type], payload);
  const nextItems = items.slice();
  if (index >= 0) {
    if (item) nextItems[index] = item;
    else nextItems.splice(index, 1);
  } else if (item) {
    nextItems.push(item);
  }

  return nextItems;
}

function* requestCart(action) {
  const { type, payload } = action;
  let items;
  try {
    items =
      type === GET_CART
        ? yield call(loadItems)
        : yield call(changeItems, action);
  } catch (error) {
    yield put(apiCartResponseError(type, error.message));
    return;
  }

  yield put(apiCartResponseSuccess(type, items));
  if (typeof payload?.onSuccess === "function") yield spawn(payload.onSuccess);
}

function* enqueueRequest(requests, action) {
  yield put(requests, action);
}

function* startCart() {
  const requests = channel();
  try {
    // Process one request at a time so each change sees the previous result.
    yield takeEvery(
      [GET_CART, ...Object.keys(mutations)],
      enqueueRequest,
      requests,
    );
    yield put(getCart());

    while (true) {
      const action = yield take(requests);
      yield call(requestCart, action);
    }
  } finally {
    requests.close();
  }
}

function* restartCart(tasks, { payload: userId }) {
  if (tasks.cart) yield cancel(tasks.cart);
  tasks.cart = userId ? yield fork(startCart) : null;
}

export default function* cartSaga() {
  const tasks = {};
  yield all([
    takeEvery(SET_CART_SESSION, restartCart, tasks),
    takeEvery(
      [API_AUTH_RESPONSE_SUCCESS, API_AUTH_RESPONSE_ERROR],
      syncCartSession,
    ),
  ]);
}
