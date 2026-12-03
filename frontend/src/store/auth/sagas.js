import {
  all,
  call,
  cancel,
  delay,
  fork,
  put,
  select,
  takeEvery,
} from "redux-saga/effects";
import { accessTokenTimeLeft } from "../../api-backend/access-token";
import authAPI from "../../api-backend/auth-backend";
import { refreshAccessToken } from "../../api-backend/axios-instance";
import { apiAuthResponseError, apiAuthResponseSuccess } from "./actions";
import {
  API_AUTH_RESPONSE_SUCCESS,
  CHECK_SESSION,
  REFRESH_AUTH,
  SUBMIT_AUTH,
} from "./actionType";

function* checkSession({ type }) {
  try {
    const user = yield call(authAPI.getCurrentUser);
    return apiAuthResponseSuccess(type, user);
  } catch (error) {
    return error.status === 401
      ? apiAuthResponseSuccess(type, null)
      : apiAuthResponseError(type, error.message);
  }
}

function* authenticate({ type, payload: { mode, fields } }) {
  try {
    if (mode === "shipping-profile") {
      const user = yield call(authAPI.updateShippingProfile, fields);
      return apiAuthResponseSuccess(type, {
        mode,
        user,
        response: { message: "Data pengiriman tersimpan." },
      });
    }
    const response =
      mode === "logout"
        ? yield call(authAPI.logoutSession)
        : yield call(authAPI.submitAuth, mode, fields);
    const user =
      mode === "login" || mode === "register"
        ? yield call(authAPI.getCurrentUser)
        : null;
    return apiAuthResponseSuccess(type, { mode, response, user });
  } catch (error) {
    return apiAuthResponseError(type, error.message);
  }
}

function* runAuthRequest(active, worker, action) {
  if (active.has(action.type)) return;
  active.add(action.type);
  let response;
  try {
    response = yield call(worker, action);
  } finally {
    active.delete(action.type);
  }
  yield put(response);
}

function changesAuthentication(action) {
  if (action.type !== API_AUTH_RESPONSE_SUCCESS) return false;
  const { actionType, data } = action.payload;
  return (
    actionType === CHECK_SESSION ||
    (actionType === SUBMIT_AUTH &&
      !["forgot-password", "shipping-profile"].includes(data.mode))
  );
}

function* keepAccessTokenFresh() {
  if (!(yield select((state) => state.auth.session.user))) return;
  while (true) {
    const timeLeft = yield call(accessTokenTimeLeft);
    if (timeLeft > 0) {
      yield delay(timeLeft);
      continue;
    }
    try {
      yield call(refreshAccessToken);
      const user = yield call(authAPI.getCurrentUser);
      yield put(apiAuthResponseSuccess(REFRESH_AUTH, user));
    } catch (error) {
      if (error.status === 401) {
        yield put(apiAuthResponseSuccess(REFRESH_AUTH, null));
        return;
      }
      yield delay(30_000);
    }
  }
}

function* restartRefresh(tasks) {
  if (tasks.refresh) yield cancel(tasks.refresh);
  tasks.refresh = yield fork(keepAccessTokenFresh);
}

export default function* authSaga() {
  const active = new Set();
  const tasks = {};
  yield all([
    takeEvery(CHECK_SESSION, runAuthRequest, active, checkSession),
    takeEvery(SUBMIT_AUTH, runAuthRequest, active, authenticate),
    takeEvery(changesAuthentication, restartRefresh, tasks),
  ]);
}
