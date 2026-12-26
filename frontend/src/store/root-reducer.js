import { combineReducers } from "@reduxjs/toolkit";
import admin from "./admin/reducers.js";
import auth from "./auth/reducers.js";
import cart from "./cart/reducers.js";
import contact from "./contact/reducers.js";
import order from "./order/reducers.js";
import product from "./product/reducers.js";
import user from "./user/reducers.js";

export default combineReducers({
  admin,
  auth,
  cart,
  contact,
  order,
  product,
  user,
});
