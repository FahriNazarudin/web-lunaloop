import { all, call, put, takeLeading } from "redux-saga/effects";
import authAPI from "../../api-backend/auth-backend";
import { apiAuthResponseError, apiAuthResponseSuccess } from "./actions";
import { CHECK_SESSION, SUBMIT_AUTH } from "./actionType";

function* checkSession({ type }) {
  try {
    const user = yield call(authAPI.getSession);
    yield put(apiAuthResponseSuccess(type, user));
  } catch (error) {
    if (error.status === 401) {
      yield put(apiAuthResponseSuccess(type, null));
    } else {
      yield put(apiAuthResponseError(type, error.message));
    }
  }
}

function* authenticate({ type, payload: { mode, fields } }) {
  try {
    const response =
      mode === "logout"
        ? yield call(authAPI.logoutSession)
        : yield call(authAPI.submitAuth, mode, fields);
    yield put(apiAuthResponseSuccess(type, { mode, response }));
  } catch (error) {
    yield put(apiAuthResponseError(type, error.message));
  }
}

export default function* authSaga() {
  yield all([
    takeLeading(CHECK_SESSION, checkSession),
    takeLeading(SUBMIT_AUTH, authenticate),
  ]);
}
