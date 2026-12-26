import {
  API_AUTH_RESPONSE_ERROR,
  API_AUTH_RESPONSE_SUCCESS,
  CHECK_SESSION,
  REFRESH_AUTH,
  SUBMIT_AUTH,
  UPDATE_PROFILE,
} from "./action-types.js";

const initialState = {
  saving: false,
  session: { user: null, loading: true, error: "" },
  request: { id: null, pending: false, error: "", message: "" },
};

export default function authReducer(state = initialState, action) {
  switch (action.type) {
    case UPDATE_PROFILE:
      return { ...state, saving: true };
    case SUBMIT_AUTH:
      if (state.request.pending) return state;
      return {
        ...state,
        request: {
          id: action.payload.id,
          pending: true,
          error: "",
          message: "",
        },
      };

    case API_AUTH_RESPONSE_SUCCESS: {
      const { actionType, data } = action.payload;
      switch (actionType) {
        case CHECK_SESSION:
          if (!state.session.loading) return state;
          return {
            ...state,
            session: { user: data, loading: false, error: "" },
          };
        case UPDATE_PROFILE:
          return {
            ...state,
            saving: false,
            session:
              state.session.user && state.session.user.id === data?.id
                ? { user: data, loading: false, error: "" }
                : state.session,
          };
        case REFRESH_AUTH:
          if (
            !state.session.user ||
            (data && data.id !== state.session.user.id)
          )
            return state;
          return {
            ...state,
            session: { user: data, loading: false, error: "" },
          };
        case SUBMIT_AUTH: {
          const { mode, response, user } = data;
          const request = {
            ...state.request,
            pending: false,
            message: response?.message ?? "",
          };
          if (mode === "forgot-password") return { ...state, request };

          return {
            ...state,
            request,
            session: { user, loading: false, error: "" },
          };
        }
        default:
          return state;
      }
    }

    case API_AUTH_RESPONSE_ERROR: {
      const { actionType, error } = action.payload;
      switch (actionType) {
        case UPDATE_PROFILE:
          return { ...state, saving: false };
        case CHECK_SESSION:
          if (!state.session.loading) return state;
          return { ...state, session: { user: null, loading: false, error } };
        case SUBMIT_AUTH:
          return {
            ...state,
            request: { ...state.request, pending: false, error },
          };
        default:
          return state;
      }
    }

    default:
      return state;
  }
}
