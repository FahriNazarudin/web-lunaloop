import {
  API_ADMIN_RESPONSE_ERROR,
  API_ADMIN_RESPONSE_SUCCESS,
  GET_DASHBOARD,
} from "./action-types.js";

export const apiAdminResponseSuccess = (actionType, data, key) => ({
  type: API_ADMIN_RESPONSE_SUCCESS,
  payload: { actionType, data, key },
});
export const apiAdminResponseError = (actionType, error, key) => ({
  type: API_ADMIN_RESPONSE_ERROR,
  payload: { actionType, error, key },
});
export const getDashboard = ({ key }) => ({
  type: GET_DASHBOARD,
  payload: { key },
});
