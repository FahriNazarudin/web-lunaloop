import { existsSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { midtransWebhook } from "../controllers/OrderController.js";
import ProductController from "../controllers/ProductController.js";
import { errorHandler } from "../middlewares/errorHandler.js";
import { admin } from "../routes/admin.js";
import { authRouter } from "../routes/auth.js";
import { carts } from "../routes/carts.js";
import { orders } from "../routes/orders.js";
import { products } from "../routes/products.js";
import { appUrl } from "./config.js";

const frontend = fileURLToPath(
  new URL("../../frontend/dist/", import.meta.url)
);

export function createApp(sendResetEmail) {
  const app = express();
  const api = express.Router();

  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "no-referrer");
    next();
  });

  api.use(cors({ origin: appUrl.origin, credentials: true }));
  api.use((req, res, next) => {
    const origin = req.get("Origin");
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
      origin &&
      origin !== appUrl.origin
    ) {
      return res
        .status(403)
        .json({ message: "Asal permintaan tidak diizinkan." });
    }
    next();
  });
  api.use(express.json({ limit: "16kb" }), cookieParser());

  api.use("/admin", admin);
  api.use("/auth", authRouter(sendResetEmail));
  api.get("/categories", ProductController.listCategories);
  api.use("/products", products);
  api.use("/carts", carts);
  api.use("/orders", orders);
  api.post("/payments/midtrans/webhook", midtransWebhook);
  api.use((_req, res) =>
    res.status(404).json({ message: "Alamat API tidak ditemukan." })
  );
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
