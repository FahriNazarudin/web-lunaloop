import {
  ADD_CART_ITEM,
  API_CART_RESPONSE_ERROR,
  API_CART_RESPONSE_SUCCESS,
  DELETE_CART_ITEM,
  GET_CART,
  SET_CART_SESSION,
  UPDATE_CART_ITEM,
} from "./action-types.js";

export const apiCartResponseSuccess = (actionType, data) => ({
  type: API_CART_RESPONSE_SUCCESS,
  payload: { actionType, data },
});

export const apiCartResponseError = (actionType, error) => ({
  type: API_CART_RESPONSE_ERROR,
  payload: { actionType, error },
});

export const setCartSession = (userId) => ({
  type: SET_CART_SESSION,
  payload: userId,
});

export const getCart = () => ({
  type: GET_CART,
});

export const addCartItem = ({ data, onSuccess }) => ({
  type: ADD_CART_ITEM,
  payload: { data, onSuccess },
});

export const updateCartItem = ({ item, quantity }) => ({
  type: UPDATE_CART_ITEM,
  payload: { item, quantity },
});

export const deleteCartItem = (item) => ({
  type: DELETE_CART_ITEM,
  payload: { item },
});
