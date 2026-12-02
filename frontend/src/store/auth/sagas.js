import { all, call, put, takeLeading } from "redux-saga/effects";
import {
  getSession,
  logoutSession,
  submitAuth,
} from "../../api-backend/auth-backend";
import {
  authFailed,
  authRequested,
  authSucceeded,
  sessionChecked,
  sessionRequested,
} from "./reducers";

function* checkSession() {
  try {
    const user = yield call(getSession);
    yield put(sessionChecked({ user, error: "" }));
  } catch (error) {
    yield put(
      sessionChecked({
        user: null,
        error: error.status === 401 ? "" : error.message,
      }),
    );
  }
}

function* authenticate({ payload: { mode, fields } }) {
  try {
    const data =
      mode === "logout"
        ? yield call(logoutSession)
        : yield call(submitAuth, mode, fields);
    yield put(authSucceeded({ mode, data }));
  } catch (error) {
    yield put(authFailed(error.message));
  }
}

export default function* authSaga() {
  yield all([
    takeLeading(sessionRequested.type, checkSession),
    takeLeading(authRequested.type, authenticate),
  ]);
}
