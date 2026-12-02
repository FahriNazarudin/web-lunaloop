import { z } from "zod";

const emailPattern =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email terlalu panjang.")
  .pipe(
    z.email({
      pattern: emailPattern,
      error: "Masukkan alamat email yang valid.",
    }),
  )
  .refine(
    (value) => value.indexOf("@") <= 64,
    "Nama pengguna email maksimal 64 karakter.",
  );
const encoder = new TextEncoder();
const loginPassword = z
  .string()
  .min(1, "Masukkan kata sandi.")
  .refine(
    (value) => encoder.encode(value).length <= 72,
    "Kata sandi maksimal 72 byte.",
  );
const newPassword = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .pipe(loginPassword);

export const resetTokenSchema = z
  .string()
  .regex(/^[0-9a-f]{64}$/, "Tautan atur ulang kata sandi tidak valid.");

export const authSchemas = {
  login: z.object({ email, password: loginPassword }),
  register: z.object({
    name: z
      .string()
      .trim()
      .min(1, "Masukkan nama lengkap.")
      .max(100, "Nama maksimal 100 karakter."),
    email,
    password: newPassword,
  }),
  "forgot-password": z.object({ email }),
  "reset-password": z
    .object({
      token: resetTokenSchema,
      password: newPassword,
      confirmPassword: z.string(),
    })
    .refine(({ password, confirmPassword }) => password === confirmPassword, {
      path: ["confirmPassword"],
      error: "Konfirmasi kata sandi belum cocok.",
    })
    .transform(({ token, password }) => ({ token, password })),
};
