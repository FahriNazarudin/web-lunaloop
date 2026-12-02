import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";
import { jwtSecret } from "../helpers/jwt.js";
import { createApp } from "./app.js";
import { appUrl, prisma, production } from "./config.js";

export { createApp };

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
