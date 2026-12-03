import multer from "multer";
import { MidtransUnavailable } from "../helpers/midtrans.js";

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof MidtransUnavailable) {
    return res.status(503).json({
      message:
        "Layanan pembayaran Midtrans belum tersedia. Coba lagi sebentar.",
    });
  }
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Ukuran gambar maksimal 5 MB."
        : "Unggah satu gambar dan isi data produk dengan benar.";
    return res
      .status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400)
      .json({ message });
  }
  if (err.status === 400 || err.status === 413) {
    return res
      .status(err.status)
      .json({ message: "Format atau ukuran permintaan tidak valid." });
  }
  console.error(err);
  res
    .status(500)
    .json({ message: "Server mengalami gangguan. Silakan coba lagi." });
}
