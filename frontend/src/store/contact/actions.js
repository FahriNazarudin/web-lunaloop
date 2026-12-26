import {
  API_CONTACT_RESPONSE_ERROR,
  API_CONTACT_RESPONSE_SUCCESS,
  RESET_CONTACT,
  SEND_CONTACT,
} from "./action-types.js";

export const apiContactResponseSuccess = (actionType) => ({
  type: API_CONTACT_RESPONSE_SUCCESS,
  payload: { actionType },
});
export const apiContactResponseError = (actionType, error) => ({
  type: API_CONTACT_RESPONSE_ERROR,
  payload: { actionType, error },
});
export const sendContact = ({ data, onSuccess }) => ({
  type: SEND_CONTACT,
  payload: { data, onSuccess },
});
export const resetContact = () => ({ type: RESET_CONTACT });
