import {
  API_ADMIN_RESPONSE_ERROR,
  API_ADMIN_RESPONSE_SUCCESS,
  GET_DASHBOARD,
} from "./action-types.js";

const initialState = { dashboard: {} };

export default function adminReducer(state = initialState, { type, payload }) {
  switch (type) {
    case GET_DASHBOARD:
      return { ...state, dashboard: { key: payload.key, isLoading: true } };
    case API_ADMIN_RESPONSE_SUCCESS:
    case API_ADMIN_RESPONSE_ERROR: {
      const { actionType, key, data, error } = payload;
      if (actionType !== GET_DASHBOARD || state.dashboard.key !== key)
        return state;
      return { ...state, dashboard: { key, data, error, isLoading: false } };
    }
    default:
      return state;
  }
}
