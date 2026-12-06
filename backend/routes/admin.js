import { Router } from "express";
import { adminOrders } from "./orders.js";
import { users } from "./user.js";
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
  const customers = { role: "user" };
  const recent = { take: 4, orderBy: [{ createdAt: "desc" }, { id: "desc" }] };
  const [
    customerCount,
    products,
    orders,
    recentProducts,
    recentOrders,
    recentCustomers,
  ] = await Promise.all([
    prisma.user.count({ where: customers }),
    prisma.product.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.groupBy({ by: ["paymentStatus"], _count: { _all: true } }),
    prisma.product.findMany({
      ...recent,
      select: { id: true, name: true, status: true, createdAt: true },
    }),
    prisma.order.findMany({
      ...recent,
      select: {
        id: true,
        recipientName: true,
        total: true,
        paymentStatus: true,
      },
    }),
    prisma.user.findMany({
      ...recent,
      where: customers,
      select: { id: true, name: true, createdAt: true },
    }),
  ]);
  res.json({
    customerCount,
    productCount: products.reduce(
      (total, group) => total + group._count._all,
      0,
    ),
    activeProductCount:
      products.find(({ status }) => status === "active")?._count._all ?? 0,
    orderCount: orders.reduce((total, group) => total + group._count._all, 0),
    pendingOrderCount:
      orders.find(({ paymentStatus }) => paymentStatus === "pending")?._count
        ._all ?? 0,
    recentProducts,
    recentOrders,
    recentCustomers,
  });
});
admin.use("/users", users);
admin.use(adminOrders);
