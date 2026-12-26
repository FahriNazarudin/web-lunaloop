import {
  all,
  call,
  cancel,
  delay,
  fork,
  put,
  select,
  takeEvery,
  takeLeading,
} from "redux-saga/effects";
import { accessTokenTimeLeft } from "../../utils/access-token.js";
import {
  apiGetCurrentUser,
  apiLogout,
  apiSubmitAuth,
  apiUpdateProfile,
} from "../../helpers/api/auth-backend.js";
import { selectCurrentUser } from "./selector.js";
import { refreshAccessToken } from "../../utils/api-utils.js";
import { apiAuthResponseError, apiAuthResponseSuccess } from "./actions.js";
import {
  API_AUTH_RESPONSE_SUCCESS,
  CHECK_SESSION,
  REFRESH_AUTH,
  SUBMIT_AUTH,
  UPDATE_PROFILE,
} from "./action-types.js";

function* checkSession({ type }) {
  try {
    const user = yield call(apiGetCurrentUser);
    return apiAuthResponseSuccess(type, user);
  } catch (error) {
    return error.status === 401
      ? apiAuthResponseSuccess(type, null)
      : apiAuthResponseError(type, error.message);
  }
}

function* authenticate({ type, payload: { mode, fields } }) {
  try {
    const response =
      mode === "logout"
        ? yield call(apiLogout)
        : yield call(apiSubmitAuth, { mode, fields });
    const user =
      mode === "login" || mode === "register"
        ? yield call(apiGetCurrentUser)
        : null;
    return apiAuthResponseSuccess(type, { mode, response, user });
  } catch (error) {
    return apiAuthResponseError(type, error.message);
  }
}

function* saveProfile({ type, payload: { data, onSuccess, onError } }) {
  let user;
  try {
    user = yield call(apiUpdateProfile, { data });
  } catch (error) {
    yield put(apiAuthResponseError(type, error.message));
    if (onError) yield call(onError, error);
    return;
  }
  yield put(apiAuthResponseSuccess(type, user));
  if (onSuccess) yield call(onSuccess, user);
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
    (actionType === SUBMIT_AUTH && data.mode !== "forgot-password")
  );
}

function* keepAccessTokenFresh() {
  if (!(yield select(selectCurrentUser))) return;
  while (true) {
    const timeLeft = yield call(accessTokenTimeLeft);
    if (timeLeft > 0) {
      yield delay(timeLeft);
      continue;
    }
    try {
      yield call(refreshAccessToken);
      const user = yield call(apiGetCurrentUser);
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
    takeLeading(UPDATE_PROFILE, saveProfile),
    takeEvery(CHECK_SESSION, runAuthRequest, active, checkSession),
    takeEvery(SUBMIT_AUTH, runAuthRequest, active, authenticate),
    takeEvery(changesAuthentication, restartRefresh, tasks),
  ]);
}
