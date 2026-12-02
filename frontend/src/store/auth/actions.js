import {
  API_AUTH_RESPONSE_ERROR,
  API_AUTH_RESPONSE_SUCCESS,
  CHECK_SESSION,
  SUBMIT_AUTH,
} from "./actionType";

export const apiAuthResponseSuccess = (actionType, data) => ({
  type: API_AUTH_RESPONSE_SUCCESS,
  payload: { actionType, data },
});

export const apiAuthResponseError = (actionType, error) => ({
  type: API_AUTH_RESPONSE_ERROR,
  payload: { actionType, error },
});

export const sessionRequested = () => ({
  type: CHECK_SESSION,
});

export const authRequested = (payload) => ({
  type: SUBMIT_AUTH,
  payload,
});
