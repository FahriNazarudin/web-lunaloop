import {
  all,
  call,
  put,
  select,
  spawn,
  takeLatest,
  takeLeading,
} from "redux-saga/effects";
import cartAPI from "../../api-backend/cart-backend";
import {
  API_AUTH_RESPONSE_ERROR,
  API_AUTH_RESPONSE_SUCCESS,
} from "../auth/actionType";
import {
  apiCartResponseError,
  apiCartResponseSuccess,
  getCart,
  setCartSession,
} from "./actions";
import {
  ADD_CART_ITEM,
  DELETE_CART_ITEM,
  GET_CART,
  SET_CART_SESSION,
  UPDATE_CART_ITEM,
} from "./actionType";
import { loadCart, saveCart } from "./storage";

const selectCart = (state) => state.cart;

function* syncCartSession() {
  const session = yield select((state) => state.auth.session);
  const { userId } = yield select(selectCart);
  const nextUserId = session.user?.id ?? null;
  if (!session.loading && userId !== nextUserId) {
    yield put(setCartSession(nextUserId));
  }
}

function* requestCart(userId, { type, payload }) {
  let nextItems;
  try {
    if (type === GET_CART) {
      nextItems = userId
        ? (yield call(cartAPI.getCart)).items
        : yield call(loadCart);
    } else {
      const { items } = yield select(selectCart);
      const target = payload.data ?? payload.item;
      const existing = items.find(
        (item) =>
          item.productId === target.productId &&
          item.categoryId === target.categoryId,
      );

      if (type === DELETE_CART_ITEM) {
        if (userId) yield call(cartAPI.deleteCartItem, target.id);
        nextItems = items.filter((item) => item !== existing);
      } else {
        let item;
        if (type === ADD_CART_ITEM) {
          const { productId, categoryId, quantity } = target;
          if (userId) {
            item = yield call(cartAPI.addCartItem, {
              productId,
              categoryId,
              quantity,
            });
          } else {
            const totalQuantity = quantity + (existing?.quantity ?? 0);
            if (!Number.isSafeInteger(totalQuantity) || totalQuantity < 1) {
              throw new Error("Jumlah produk melebihi batas keranjang.");
            }
            item = { ...target, quantity: totalQuantity };
          }
        } else {
          const { quantity } = payload;
          if (!Number.isSafeInteger(quantity) || quantity < 1) {
            throw new Error("Jumlah produk tidak valid.");
          }
          item = userId
            ? yield call(cartAPI.updateCartItem, target.id, { quantity })
            : { ...target, quantity };
        }
        nextItems = existing
          ? items.map((current) => (current === existing ? item : current))
          : [...items, item];
      }
      if (!userId) yield call(saveCart, nextItems);
    }
  } catch (error) {
    yield put(apiCartResponseError(type, error.message));
    return;
  }

  yield put(apiCartResponseSuccess(type, nextItems));
  if (typeof payload?.onSuccess === "function") yield spawn(payload.onSuccess);
}

function* watchCart({ payload: userId }) {
  yield takeLeading(
    [GET_CART, ADD_CART_ITEM, UPDATE_CART_ITEM, DELETE_CART_ITEM],
    requestCart,
    userId,
  );
  yield put(getCart());
}

export default function* cartSaga() {
  yield all([
    takeLatest(SET_CART_SESSION, watchCart),
    takeLatest(
      [API_AUTH_RESPONSE_SUCCESS, API_AUTH_RESPONSE_ERROR],
      syncCartSession,
    ),
  ]);
}
