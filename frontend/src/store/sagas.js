import { all, fork } from "redux-saga/effects";
import { adminSaga } from "./admin";
import { orderSaga } from "./order";
import authSaga from "./auth/sagas";
import cartSaga from "./cart/sagas";
import productSaga from "./product/sagas";

export default function* rootSaga() {
  yield all([
    fork(adminSaga),
    fork(authSaga),
    fork(cartSaga),
    fork(orderSaga),
    fork(productSaga),
  ]);
}
