import { call, put, takeLatest } from "redux-saga/effects";
import { apiGetDashboard } from "../../helpers/api/admin-backend.js";
import { GET_DASHBOARD } from "./action-types.js";
import { apiAdminResponseError, apiAdminResponseSuccess } from "./actions.js";

function* loadDashboard({ type, payload: { key } }) {
  const controller = new AbortController();
  try {
    const data = yield call(apiGetDashboard, { signal: controller.signal });
    yield put(apiAdminResponseSuccess(type, data, key));
  } catch (error) {
    yield put(apiAdminResponseError(type, error.message, key));
  } finally {
    controller.abort();
  }
}

export default function* adminSaga() {
  yield takeLatest(GET_DASHBOARD, loadDashboard);
}
