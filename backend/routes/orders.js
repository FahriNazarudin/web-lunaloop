import { Router } from "express";
import { HttpError } from "../helpers/http-error.js";
import { authentication } from "../middlewares/authentication.js";
import {
  checkout,
  listAdminOrders,
  midtransWebhook,
  updateShipping,
  getOrder,
  listOrders,
  refreshPayment,
} from "../controllers/orders/handlers.js";
import { MidtransUnavailable } from "../controllers/orders/midtrans.js";

function paymentError(error, _req, res, next) {
  if (res.headersSent || !(error instanceof MidtransUnavailable))
    return next(error);
  next(
    new HttpError(
      503,
      "Layanan pembayaran Midtrans belum tersedia. Coba lagi sebentar.",
    ),
  );
}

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
orders.use(paymentError);

export const orderPayments = Router();
orderPayments.post("/midtrans/webhook", midtransWebhook);
orderPayments.use(paymentError);

export const adminOrders = Router();
adminOrders.get("/orders", listAdminOrders);
adminOrders.patch("/orders/:id/shipping", updateShipping);
adminOrders.use(paymentError);
