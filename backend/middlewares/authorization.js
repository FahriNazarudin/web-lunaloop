import { HttpError } from "../helpers/http-error.js";

export function authorization(req, _res, next) {
  if (req.user?.role !== "admin") {
    throw new HttpError(403, "Halaman ini hanya untuk admin.");
  }
  next();
}
