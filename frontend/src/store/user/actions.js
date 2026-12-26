import {
  ADD_USER,
  API_USER_RESPONSE_ERROR,
  API_USER_RESPONSE_SUCCESS,
  DELETE_USER,
  GET_USER_BY_ID,
  GET_USER_LIST,
  RESET_USER_BY_ID,
  RESET_USER_LIST,
  UPDATE_USER,
} from "./action-types.js";

export const apiUserResponseSuccess = (actionType, data, key) => ({
  type: API_USER_RESPONSE_SUCCESS,
  payload: { actionType, data, key },
});
export const apiUserResponseError = (actionType, error, key) => ({
  type: API_USER_RESPONSE_ERROR,
  payload: { actionType, error, key },
});

export const getUserList = ({ key, page, keyword }) => ({
  type: GET_USER_LIST,
  payload: { key, page, keyword },
});
export const getUserById = ({ key, id }) => ({
  type: GET_USER_BY_ID,
  payload: { key, id },
});
export const resetUserList = () => ({ type: RESET_USER_LIST });
export const resetUserById = () => ({ type: RESET_USER_BY_ID });
export const addUser = (payload) => ({ type: ADD_USER, payload });
export const updateUser = (payload) => ({ type: UPDATE_USER, payload });
export const deleteUser = (payload) => ({ type: DELETE_USER, payload });
