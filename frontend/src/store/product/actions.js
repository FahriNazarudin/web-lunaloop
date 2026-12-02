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

export const apiProductResponseSuccess = (actionType, data) => ({
  type: API_PRODUCT_RESPONSE_SUCCESS,
  payload: { actionType, data },
});

export const apiProductResponseError = (actionType, error) => ({
  type: API_PRODUCT_RESPONSE_ERROR,
  payload: { actionType, error },
});

export const getProduct = ({ filter } = {}) => ({
  type: GET_PRODUCT,
  payload: { filter },
});

export const getProductById = ({ id, onError = "" }) => ({
  type: GET_PRODUCT_BY_ID,
  payload: { id, onError },
});

export const addProduct = ({ data, files, onSuccess }) => ({
  type: ADD_PRODUCT,
  payload: { data, files, onSuccess },
});

export const updateProduct = ({ data, onSuccess }) => ({
  type: UPDATE_PRODUCT,
  payload: { data, onSuccess },
});

export const deleteProduct = ({ data, id, onSuccess }) => ({
  type: DELETE_PRODUCT,
  payload: { data, id, onSuccess },
});

export const resetProduct = () => ({
  type: RESET_PRODUCT,
});
