import { existsSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import nodemailer from "nodemailer";
import { listCategories } from "../controllers/ProductController.js";
import { jwtSecret } from "../helpers/jwt.js";
import { errorHandler } from "../middlewares/errorHandler.js";
import { authRouter } from "../routes/auth.js";
import { carts } from "../routes/carts.js";
import { appUrl, prisma, production } from "./config.js";
import { products } from "../routes/products.js";

const frontend = fileURLToPath(
  new URL("../../frontend/dist/", import.meta.url),
);

export function createApp(sendResetEmail) {
  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Referrer-Policy", "no-referrer");
    next();
  });
  app.use("/api", cors({ origin: appUrl.origin, credentials: true }));
  app.use("/api", (req, res, next) => {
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
  app.use("/api", express.json({ limit: "16kb" }), cookieParser());
  app.use("/api/auth", authRouter(sendResetEmail));
  app.get("/api/categories", listCategories);
  app.use("/api/products", products);
  app.use("/api/carts", carts);
  app.use("/api", (_req, res) =>
    res.status(404).json({ message: "Alamat API tidak ditemukan." }),
  );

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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { SMTP_URL, MAIL_FROM } = process.env;
  if (!process.env.DATABASE_URL)
    throw new Error("Isi DATABASE_URL di backend/.env.");
  if (production && appUrl.protocol !== "https:")
    throw new Error("APP_URL produksi harus menggunakan HTTPS.");
  if ((production || SMTP_URL || MAIL_FROM) && !(SMTP_URL && MAIL_FROM)) {
    throw new Error(
      "Isi SMTP_URL dan MAIL_FROM untuk mengirim email reset kata sandi.",
    );
  }

  const mailer = SMTP_URL ? nodemailer.createTransport(SMTP_URL) : null;
  const app = createApp(async (email, value) => {
    const link = new URL("/reset-password", appUrl);
    link.searchParams.set("token", value);
    if (!mailer) {
      console.info(`[dev] Tautan reset untuk ${email}: ${link}`);
      return;
    }
    await mailer.sendMail({
      from: MAIL_FROM,
      to: email,
      subject: "Atur ulang kata sandi LunaLoop",
      text: `Gunakan tautan ini dalam 30 menit untuk mengatur ulang kata sandi LunaLoop kamu:\n\n${link}\n\nAbaikan email ini jika kamu tidak memintanya.`,
    });
  });

  jwtSecret();
  await prisma.$connect();
  const port = Number(process.env.PORT || 4000);
  const host = process.env.HOST || (production ? "0.0.0.0" : "127.0.0.1");
  app.listen(port, host, () =>
    console.info(`LunaLoop API aktif di http://localhost:${port}`),
  );
}
