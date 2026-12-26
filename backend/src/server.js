import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";
import { jwtSecret } from "../helpers/jwt.js";
import { createApp } from "./app.js";
import { appUrl, prisma, production } from "./config.js";
import { passwordResetEmail } from "./password-reset-email.js";

export { createApp };

export function createServerApp() {
  const { SMTP_URL, MAIL_FROM } = process.env;
  if (!process.env.DATABASE_URL)
    throw new Error("Isi DATABASE_URL di backend/.env.");
  if (production && appUrl.protocol !== "https:")
    throw new Error("APP_URL produksi harus menggunakan HTTPS.");
  if ((production || SMTP_URL || MAIL_FROM) && !(SMTP_URL && MAIL_FROM)) {
    throw new Error(
      "Isi SMTP_URL dan MAIL_FROM untuk mengirim email Lunaloop.",
    );
  }

  jwtSecret();
  const mailer = SMTP_URL ? nodemailer.createTransport(SMTP_URL) : null;
  return createApp(
    async (email, value, appOrigin) => {
      const link = new URL("/reset-password", appOrigin);
      link.searchParams.set("token", value);
      if (!mailer) {
        console.info(`[dev] Tautan reset untuk ${email}: ${link}`);
        return;
      }
      await mailer.sendMail({
        from: MAIL_FROM,
        to: email,
        ...passwordResetEmail(link),
      });
    },
    async (message) => {
      if (!mailer) throw new Error("SMTP belum tersedia.");
      await mailer.sendMail({ from: MAIL_FROM, ...message });
    },
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const app = createServerApp();
  await prisma.$connect();
  const port = Number(process.env.PORT || 4000);
  const host = process.env.HOST || (production ? "0.0.0.0" : "127.0.0.1");
  app.listen(port, host, () =>
    console.info(`LunaLoop API aktif di http://localhost:${port}`),
  );
}
