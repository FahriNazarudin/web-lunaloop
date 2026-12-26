import { all, fork } from "redux-saga/effects";
import adminSaga from "./admin/sagas.js";
import authSaga from "./auth/sagas.js";
import cartSaga from "./cart/sagas.js";
import contactSaga from "./contact/sagas.js";
import orderSaga from "./order/sagas.js";
import productSaga from "./product/sagas.js";
import userSaga from "./user/sagas.js";

export const sagas = [
  adminSaga,
  authSaga,
  cartSaga,
  contactSaga,
  orderSaga,
  productSaga,
  userSaga,
];

export default function* rootSaga() {
  yield all(sagas.map((saga) => fork(saga)));
}
