import { Router } from "express";
import {
  listAdminOrders,
  updateShipping,
} from "../controllers/OrderController.js";
import { listUsers } from "../controllers/UserController.js";
import { authentication } from "../middlewares/authentication.js";
import { authorization } from "../middlewares/authorization.js";
import { prisma } from "../src/config.js";

export const admin = Router();

admin.use(authentication, authorization);
admin.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

admin.get("/dashboard", async (_req, res) => {
  const [customerCount, productCount] = await Promise.all([
    prisma.user.count({ where: { role: "user" } }),
    prisma.product.count(),
  ]);
  res.json({ customerCount, productCount });
});
admin.get("/users", listUsers);
admin.get("/orders", listAdminOrders);
admin.patch("/orders/:id/shipping", updateShipping);
