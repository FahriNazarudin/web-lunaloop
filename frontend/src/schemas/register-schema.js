import { validation } from "../config/messages.js";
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
    validation.name,
  );

function fullName({ firstName, lastName }) {
  return [firstName, lastName].filter(Boolean).join(" ");
}

export const registerSchema = z
  .object({
    firstName: namePart.min(1, validation.firstName),
    lastName: namePart.min(1, validation.lastName).prefault(""),
    email: loginSchema.shape.email,
    password: z
      .string()
      .min(8, validation.shortPassword)
      .pipe(loginSchema.shape.password),
  })
  .refine((fields) => fullName(fields).length <= 100, {
    path: ["lastName"],
    message: validation.fullName,
  });

export const registrationFormSchema = registerSchema.transform((fields) => ({
  name: fullName(fields),
  email: fields.email,
  password: fields.password,
}));
