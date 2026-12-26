import { createSelector } from "@reduxjs/toolkit";

export const selectOrder = (state) => state.order;
export const selectOrderList = (state) => selectOrder(state).orderList;
export const selectOrderById = (state) => selectOrder(state).orderById;
export const selectCheckout = (state) => selectOrder(state).checkout;
export const selectShipping = (state) => selectOrder(state).shipping;
export const selectShippingRates = createSelector(
  (state) => selectOrder(state).shippingRates,
  ({ key, data, error }) => ({
    key,
    rate: data?.options?.[0],
    international: data?.international,
    error,
  }),
);
export const selectPayment = (state) => selectOrder(state).payment;
