import {
  ADD_CART_ITEM,
  API_CART_RESPONSE_ERROR,
  API_CART_RESPONSE_SUCCESS,
  DELETE_CART_ITEM,
  GET_CART,
  SET_CART_SESSION,
  UPDATE_CART_ITEM,
} from "./action-types.js";

const initialState = {
  userId: undefined,
  items: [],
  isLoading: true,
  saving: false,
  pendingLoads: 0,
  pendingSaves: 0,
  loadError: "",
  error: "",
};

export default function cartReducer(state = initialState, action) {
  switch (action.type) {
    case SET_CART_SESSION:
      return {
        ...initialState,
        userId: action.payload,
        isLoading: Boolean(action.payload),
      };
    case GET_CART:
      if (!state.userId) return state;
      return {
        ...state,
        isLoading: true,
        pendingLoads: state.pendingLoads + 1,
        loadError: "",
        error: "",
      };
    case ADD_CART_ITEM:
    case UPDATE_CART_ITEM:
    case DELETE_CART_ITEM:
      if (!state.userId) return state;
      return {
        ...state,
        saving: true,
        pendingSaves: state.pendingSaves + 1,
        error: "",
      };
    case API_CART_RESPONSE_SUCCESS:
    case API_CART_RESPONSE_ERROR: {
      const { actionType, data, error } = action.payload;
      const items =
        action.type === API_CART_RESPONSE_SUCCESS ? data : state.items;
      if (actionType === GET_CART) {
        const pendingLoads = state.pendingLoads - 1;
        return {
          ...state,
          items,
          isLoading: pendingLoads > 0,
          pendingLoads,
          loadError: error ?? "",
        };
      }
      const pendingSaves = state.pendingSaves - 1;
      return {
        ...state,
        items,
        saving: pendingSaves > 0,
        pendingSaves,
        error: error ?? "",
      };
    }
    default:
      return state;
  }
}
