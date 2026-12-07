import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { normalizeEmail, validEmail } from "../helpers/email.js";

export function contactRouter(sendContactEmail) {
  const router = Router();
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: { message: "Terlalu banyak pesan. Coba lagi dalam 15 menit." },
  });
  router.post("/", limit, async (req, res) => {
    const { name, email, phone = "", message } = req.body ?? {};
    const replyTo = normalizeEmail(email);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 100 ||
      !validEmail(replyTo) ||
      typeof phone !== "string" ||
      phone.length > 40 ||
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 3000
    ) {
      return res
        .status(400)
        .json({ message: "Periksa nama, alamat email, dan isi pesanmu." });
    }
    try {
      await sendContactEmail({
        to: "gamelegit96@gmail.com",
        replyTo,
        subject: "Pesan baru dari formulir kontak Lunaloop",
        text: [
          "Nama: " + name.trim(),
          "Email: " + replyTo,
          ...(phone.trim() ? ["Telepon: " + phone.trim()] : []),
          "",
          message.trim(),
        ].join("\n"),
      });
      res.sendStatus(204);
    } catch {
      res
        .status(503)
        .json({ message: "Pesan belum terkirim. Silakan coba lagi sebentar." });
    }
  });
  return router;
}
