import {
  API_CONTACT_RESPONSE_ERROR,
  API_CONTACT_RESPONSE_SUCCESS,
  RESET_CONTACT,
  SEND_CONTACT,
} from "./action-types.js";

const initialState = { saving: false, isSuccess: false, error: "" };

export default function contactReducer(
  state = initialState,
  { type, payload },
) {
  switch (type) {
    case SEND_CONTACT:
      return { ...initialState, saving: true };
    case RESET_CONTACT:
      return initialState;
    case API_CONTACT_RESPONSE_SUCCESS:
      return { ...initialState, isSuccess: true };
    case API_CONTACT_RESPONSE_ERROR:
      return { ...initialState, error: payload.error };
    default:
      return state;
  }
}
