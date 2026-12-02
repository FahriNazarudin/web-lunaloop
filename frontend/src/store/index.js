import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";
import auth from "./auth/reducers";
import authSaga from "./auth/sagas";
import cart, { saveCart } from "./cart";

const saga = createSagaMiddleware();

export const store = configureStore({
  reducer: { auth, cart },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false }).concat(saga),
  // Auth actions may carry form credentials.
  devTools: false,
});

let previousCart = store.getState().cart;
store.subscribe(() => {
  const { cart } = store.getState();
  if (cart === previousCart) return;
  previousCart = cart;
  saveCart(cart);
});

saga.run(authSaga);
