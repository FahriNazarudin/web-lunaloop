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

const initialState = { userList: {}, userById: {}, saving: false };
const reads = { [GET_USER_LIST]: "userList", [GET_USER_BY_ID]: "userById" };

export default function userReducer(state = initialState, { type, payload }) {
  switch (type) {
    case GET_USER_LIST:
    case GET_USER_BY_ID:
      return { ...state, [reads[type]]: { key: payload.key, isLoading: true } };
    case RESET_USER_LIST:
      return { ...state, userList: {} };
    case RESET_USER_BY_ID:
      return { ...state, userById: {} };
    case ADD_USER:
    case UPDATE_USER:
    case DELETE_USER:
      return { ...state, saving: true };
    case API_USER_RESPONSE_SUCCESS:
    case API_USER_RESPONSE_ERROR: {
      const { actionType, key, data, error } = payload;
      const field = reads[actionType];
      if (!field) return { ...state, saving: false };
      if (state[field].key !== key) return state;
      return { ...state, [field]: { key, data, error, isLoading: false } };
    }
    default:
      return state;
  }
}
