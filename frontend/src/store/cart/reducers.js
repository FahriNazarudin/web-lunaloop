import {
  ADD_CART_ITEM,
  API_CART_RESPONSE_ERROR,
  API_CART_RESPONSE_SUCCESS,
  DELETE_CART_ITEM,
  GET_CART,
  SET_CART_SESSION,
  UPDATE_CART_ITEM,
} from "./actionType";

const initialState = {
  userId: undefined,
  items: [],
  isLoading: true,
  saving: false,
  loadError: "",
  error: "",
};

export default function cartReducer(state = initialState, action) {
  switch (action.type) {
    case SET_CART_SESSION:
      return { ...initialState, userId: action.payload };
    case GET_CART:
      return { ...state, isLoading: true, loadError: "", error: "" };
    case ADD_CART_ITEM:
    case UPDATE_CART_ITEM:
    case DELETE_CART_ITEM:
      return { ...state, saving: true, error: "" };
    case API_CART_RESPONSE_SUCCESS:
      return {
        ...state,
        items: action.payload.data,
        isLoading: false,
        saving: false,
      };
    case API_CART_RESPONSE_ERROR:
      return action.payload.actionType === GET_CART
        ? { ...state, isLoading: false, loadError: action.payload.error }
        : { ...state, saving: false, error: action.payload.error };
    default:
      return state;
  }
}
