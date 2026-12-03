import { Router } from "express";
import {
  checkout,
  getOrder,
  listOrders,
  refreshPayment,
} from "../controllers/OrderController.js";
import { authentication } from "../middlewares/authentication.js";

export const orders = Router();
orders.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
orders.use(authentication);
orders.get("/", listOrders);
orders.post("/checkout", checkout);
orders.get("/:id", getOrder);
orders.post("/:id/payment-status", refreshPayment);
