import { z } from "zod";
import { loginSchema } from "./login-schema.js";

const namePart = z
  .string()
  .trim()
  .overwrite((value) => value.replace(/\s+/gu, " "))
  .refine(
    (value) =>
      !value ||
      (/\p{L}/u.test(value) && /^[\p{L}\p{M} .'’ʼ‐‑-]+$/u.test(value)),
    "Gunakan huruf, spasi, titik, apostrof, atau tanda hubung.",
  );

function fullName({ firstName, lastName }) {
  return [firstName, lastName].filter(Boolean).join(" ");
}

export const registerSchema = z
  .object({
    firstName: namePart.min(1, "Masukkan nama depan."),
    lastName: namePart.min(1, "Masukkan nama belakang.").prefault(""),
    email: loginSchema.shape.email,
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .pipe(loginSchema.shape.password),
  })
  .refine((fields) => fullName(fields).length <= 100, {
    path: ["lastName"],
    message: "Nama lengkap maksimal 100 karakter.",
  });

export const registrationFormSchema = registerSchema.transform((fields) => ({
  name: fullName(fields),
  email: fields.email,
  password: fields.password,
}));
