export const selectProduct = (state) => state.product;
export const selectProductList = (state) => selectProduct(state).productList;
export const selectProductById = (state) => selectProduct(state).productById;
export const selectProductSaving = (state) => selectProduct(state).saving;
