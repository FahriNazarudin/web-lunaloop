import { z } from "zod";
import { forgotPasswordSchema } from "./forgot-password-schema";
import { loginSchema } from "./login-schema";
import { registerSchema, registrationFormSchema } from "./register-schema";

export const resetTokenSchema = z
  .string()
  .regex(/^[0-9a-f]{64}$/, "Tautan atur ulang kata sandi tidak valid.");

export const authSchemas = {
  login: loginSchema,
  register: registrationFormSchema,
  "forgot-password": forgotPasswordSchema,
  "reset-password": z
    .object({
      token: resetTokenSchema,
      password: registerSchema.shape.password,
      confirmPassword: z.string(),
    })
    .refine(({ password, confirmPassword }) => password === confirmPassword, {
      path: ["confirmPassword"],
      error: "Konfirmasi kata sandi belum cocok.",
    })
    .transform(({ token, password }) => ({ token, password })),
};
