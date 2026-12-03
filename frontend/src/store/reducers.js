import { combineReducers } from "@reduxjs/toolkit";
import admin from "./admin";
import order from "./order";
import auth from "./auth/reducers";
import cart from "./cart/reducers";
import product from "./product/reducers";

export default combineReducers({ admin, auth, cart, order, product });
