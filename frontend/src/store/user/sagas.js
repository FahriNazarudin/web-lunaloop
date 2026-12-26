import { all, call, put, takeLatest, takeLeading } from "redux-saga/effects";
import {
  apiAddUser,
  apiDeleteUser,
  apiGetUserById,
  apiGetUserList,
  apiUpdateUser,
} from "../../helpers/api/user-backend.js";
import {
  ADD_USER,
  DELETE_USER,
  GET_USER_BY_ID,
  GET_USER_LIST,
  RESET_USER_BY_ID,
  RESET_USER_LIST,
  UPDATE_USER,
} from "./action-types.js";
import { apiUserResponseError, apiUserResponseSuccess } from "./actions.js";

function* readUser(request, { type, payload }) {
  if (!payload) return;
  const controller = new AbortController();
  try {
    const data = yield call(request, { ...payload, signal: controller.signal });
    yield put(apiUserResponseSuccess(type, data, payload.key));
  } catch (error) {
    yield put(apiUserResponseError(type, error.message, payload.key));
  } finally {
    controller.abort();
  }
}

const mutations = {
  [ADD_USER]: apiAddUser,
  [UPDATE_USER]: apiUpdateUser,
  [DELETE_USER]: apiDeleteUser,
};

function* saveUser({ type, payload }) {
  let response;
  try {
    response = yield call(mutations[type], payload);
  } catch (error) {
    yield put(apiUserResponseError(type, error.message));
    if (payload.onError) yield call(payload.onError, error);
    return;
  }
  yield put(apiUserResponseSuccess(type, response));
  if (payload.onSuccess) yield call(payload.onSuccess, response);
}

export default function* userSaga() {
  yield all([
    takeLatest([GET_USER_LIST, RESET_USER_LIST], readUser, apiGetUserList),
    takeLatest([GET_USER_BY_ID, RESET_USER_BY_ID], readUser, apiGetUserById),
    takeLeading(Object.keys(mutations), saveUser),
  ]);
}
