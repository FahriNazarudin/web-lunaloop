import { call, put, takeLatest } from "redux-saga/effects";
import { apiSendContact } from "../../helpers/api/contact-backend.js";
import { RESET_CONTACT, SEND_CONTACT } from "./action-types.js";
import {
  apiContactResponseError,
  apiContactResponseSuccess,
} from "./actions.js";

function* submitContact({ type, payload }) {
  if (type === RESET_CONTACT) return;
  try {
    yield call(apiSendContact, { data: payload.data });
  } catch (error) {
    yield put(apiContactResponseError(type, error.message));
    return;
  }
  yield put(apiContactResponseSuccess(type));
  if (payload.onSuccess) yield call(payload.onSuccess);
}

export default function* contactSaga() {
  yield takeLatest([SEND_CONTACT, RESET_CONTACT], submitContact);
}
