import { createSlice } from "@reduxjs/toolkit";

const storageKey = "lunaloop.cart.v1";

function isCartItem(item) {
  return (
    item &&
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    Number.isSafeInteger(item.price) &&
    item.price > 0 &&
    typeof item.categoryId === "string" &&
    typeof item.categoryName === "string" &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0
  );
}

function loadCart() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(items) ? items.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // The cart remains available for the current session if storage is blocked.
  }
}

export const findCartItem = (items, productId, categoryId) =>
  items.find(
    (item) => item.productId === productId && item.categoryId === categoryId,
  );

const cart = createSlice({
  name: "cart",
  initialState: loadCart,
  reducers: {
    itemAdded(items, { payload }) {
      const existing = findCartItem(
        items,
        payload.productId,
        payload.categoryId,
      );
      if (existing) {
        Object.assign(existing, payload, {
          quantity: existing.quantity + payload.quantity,
        });
      } else {
        items.push(payload);
      }
    },
    itemQuantityAdjusted(items, { payload: { productId, categoryId, delta } }) {
      const item = findCartItem(items, productId, categoryId);
      if (!item) return;

      const quantity = item.quantity + delta;
      if (Number.isSafeInteger(quantity) && quantity > 0) {
        item.quantity = quantity;
      }
    },
    itemRemoved(items, { payload: { productId, categoryId } }) {
      return items.filter(
        (item) =>
          item.productId !== productId || item.categoryId !== categoryId,
      );
    },
  },
});

export const { itemAdded, itemQuantityAdjusted, itemRemoved } = cart.actions;
export default cart.reducer;
