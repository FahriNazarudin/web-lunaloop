import { existsSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import ProductController from "../controllers/ProductController.js";
import { errorHandler } from "../middlewares/errorHandler.js";
import { admin } from "../routes/admin.js";
import { authRouter } from "../routes/auth.js";
import { contactRouter } from "../routes/contact.js";
import { carts } from "../routes/carts.js";
import { orderPayments, orders } from "../routes/orders.js";
import { products } from "../routes/products.js";
import { appOrigins, appUrl } from "./config.js";

const frontend = fileURLToPath(
  new URL("../../frontend/dist/", import.meta.url),
);

export function createApp(sendResetEmail, sendContactEmail) {
  const app = express();
  const api = express.Router();

  app.disable("x-powered-by");
  if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "no-referrer");
    next();
  });

  api.use(cors({ origin: appOrigins, credentials: true }));
  api.use((req, _res, next) => {
    const origin = req.get("Origin");
    const trusted = appOrigins.includes(origin);
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      origin &&
      !trusted
    ) {
      throw { name: "RequestOriginForbidden" };
    }
    req.appOrigin = trusted ? origin : appUrl.origin;
    next();
  });
  api.use(express.json({ limit: "16kb" }), cookieParser());

  api.use("/contact", contactRouter(sendContactEmail));
  api.use("/admin", admin);
  api.use("/auth", authRouter(sendResetEmail));
  api.get("/categories", ProductController.listCategories);
  api.use("/products", products);
  api.use("/carts", carts);
  api.use("/orders", orders);
  api.use("/payments", orderPayments);
  api.use(() => {
    throw { name: "ApiRouteNotFound" };
  });
  app.use("/api", api);

  if (existsSync(frontend)) {
    app.use(express.static(frontend));
    app.get("/{*path}", (req, res, next) => {
      if (extname(req.path) || !req.accepts("html")) return next();
      res.sendFile("index.html", { root: frontend });
    });
  }

  app.use(errorHandler);
  return app;
}
