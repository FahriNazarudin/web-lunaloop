import { combineReducers } from "@reduxjs/toolkit";
import auth from "./auth/reducers";
import cart from "./cart/reducers";
import product from "./product/reducers";

export default combineReducers({ auth, cart, product });
