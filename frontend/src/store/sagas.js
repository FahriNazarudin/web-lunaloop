import { all, fork } from "redux-saga/effects";
import authSaga from "./auth/sagas";
import cartSaga from "./cart/sagas";
import productSaga from "./product/sagas";

export default function* rootSaga() {
  yield all([fork(authSaga)]);
  yield all([fork(cartSaga)]);
  yield all([fork(productSaga)]);
}
