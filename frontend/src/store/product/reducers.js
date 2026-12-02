import {
  ADD_PRODUCT,
  API_PRODUCT_RESPONSE_ERROR,
  API_PRODUCT_RESPONSE_SUCCESS,
  DELETE_PRODUCT,
  GET_PRODUCT,
  GET_PRODUCT_BY_ID,
  RESET_PRODUCT,
  UPDATE_PRODUCT,
} from "./actionType";

const initialState = {
  productList: [],
  productById: [],
  error: "",
  saving: false,
  isSuccess: false,
  isLoading: false,
};

export default function MasterProduct(state = initialState, action) {
  switch (action.type) {
    case RESET_PRODUCT:
      return initialState;

    case GET_PRODUCT:
    case GET_PRODUCT_BY_ID:
      return { ...state, isLoading: true, error: "" };

    case ADD_PRODUCT:
    case UPDATE_PRODUCT:
    case DELETE_PRODUCT:
      return { ...state, saving: true, isSuccess: false, error: "" };

    case API_PRODUCT_RESPONSE_SUCCESS: {
      const { actionType, data } = action.payload;
      switch (actionType) {
        case GET_PRODUCT:
          return { ...state, productList: data, isLoading: false, error: "" };
        case GET_PRODUCT_BY_ID:
          return { ...state, productById: data, isLoading: false, error: "" };
        case ADD_PRODUCT:
        case UPDATE_PRODUCT:
        case DELETE_PRODUCT:
          return {
            ...state,
            saving: false,
            isSuccess: true,
            response: data,
            error: "",
          };
        default:
          return state;
      }
    }

    case API_PRODUCT_RESPONSE_ERROR: {
      const { actionType, error } = action.payload;
      switch (actionType) {
        case GET_PRODUCT:
          return { ...state, productList: null, isLoading: false, error };
        case GET_PRODUCT_BY_ID:
          return { ...state, productById: {}, isLoading: false, error };
        case ADD_PRODUCT:
        case UPDATE_PRODUCT:
        case DELETE_PRODUCT:
          return { ...state, saving: false, isSuccess: false, error };
        default:
          return state;
      }
    }

    default:
      return state;
  }
}
