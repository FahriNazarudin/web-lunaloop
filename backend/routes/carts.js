import { Router } from "express";
import {
  addCartItem,
  deleteCartItem,
  getCartItem,
  listCartItems,
  updateCartItem,
} from "../controllers/CartController.js";
import { requireCustomer } from "../middlewares/authorization.js";
import { authentication } from "../middlewares/authentication.js";

export const carts = Router();
carts.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
carts.use(authentication, requireCustomer);
carts.get("/", listCartItems);
carts.get("/:id", getCartItem);
carts.post("/", addCartItem);
carts.put("/:id", updateCartItem);
carts.delete("/:id", deleteCartItem);
