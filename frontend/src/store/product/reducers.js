import {
  ADD_PRODUCT,
  API_PRODUCT_RESPONSE_ERROR,
  API_PRODUCT_RESPONSE_SUCCESS,
  DELETE_PRODUCT,
  GET_PRODUCT_LIST,
  GET_PRODUCT_BY_ID,
  REACTIVATE_PRODUCT,
  UPDATE_PRODUCT,
} from "./action-types.js";

const initialState = {
  productList: {},
  productById: {},
  saving: false,
};

const reads = {
  [GET_PRODUCT_LIST]: "productList",
  [GET_PRODUCT_BY_ID]: "productById",
};

export default function productReducer(
  state = initialState,
  { type, payload },
) {
  switch (type) {
    case GET_PRODUCT_LIST:
    case GET_PRODUCT_BY_ID:
      return { ...state, [reads[type]]: { key: payload.key, isLoading: true } };
    case ADD_PRODUCT:
    case UPDATE_PRODUCT:
    case DELETE_PRODUCT:
    case REACTIVATE_PRODUCT:
      return { ...state, saving: true };
    case API_PRODUCT_RESPONSE_SUCCESS:
    case API_PRODUCT_RESPONSE_ERROR: {
      const { actionType, data, error, key } = payload;
      const field = reads[actionType];
      if (!field) return { ...state, saving: false };
      if (state[field].key !== key) return state;
      return { ...state, [field]: { key, data, error, isLoading: false } };
    }
    default:
      return state;
  }
}
