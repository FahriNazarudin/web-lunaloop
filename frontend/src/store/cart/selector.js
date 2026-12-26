export const selectCart = (state) => state.cart;
export const selectCartCount = (state) => selectCart(state).items.length;
