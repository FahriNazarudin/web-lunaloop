import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  forgotPassword,
  login,
  logout,
  me,
  refresh,
  register,
  resetPassword,
  updateMe,
} from "../controllers/AuthController.js";
import { requireCustomer } from "../middlewares/authorization.js";
import { authentication } from "../middlewares/authentication.js";

const requestLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 25,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak percobaan. Coba lagi dalam beberapa menit.",
  },
});

export function authRouter(sendResetEmail) {
  const router = Router();
  router.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  router.post("/register", requestLimit, register);
  router.post("/login", requestLimit, login);
  router.get("/me", authentication, me);
  router.patch("/me", authentication, requireCustomer, requestLimit, updateMe);
  router.post("/refresh", refresh);
  router.post("/logout", logout);
  router.post("/forgot-password", requestLimit, forgotPassword(sendResetEmail));
  router.post("/reset-password", requestLimit, resetPassword);
  return router;
}
