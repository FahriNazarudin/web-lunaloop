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

export const apiProductResponseSuccess = (actionType, data, key) => ({
  type: API_PRODUCT_RESPONSE_SUCCESS,
  payload: { actionType, data, key },
});

export const apiProductResponseError = (actionType, error, key) => ({
  type: API_PRODUCT_RESPONSE_ERROR,
  payload: { actionType, error, key },
});

export const getProductList = ({
  key,
  page,
  pageSize,
  sortBy,
  sortOrder,
  keyword,
  isActive,
}) => ({
  type: GET_PRODUCT_LIST,
  payload: { key, page, pageSize, sortBy, sortOrder, keyword, isActive },
});
export const getProductById = (payload) => ({
  type: GET_PRODUCT_BY_ID,
  payload,
});
export const addProduct = (payload) => ({ type: ADD_PRODUCT, payload });
export const updateProduct = (payload) => ({ type: UPDATE_PRODUCT, payload });
export const deleteProduct = (payload) => ({ type: DELETE_PRODUCT, payload });
export const reactivateProduct = (payload) => ({
  type: REACTIVATE_PRODUCT,
  payload,
});
