import { validation } from "../config/messages.js";
import { z } from "zod";
import { forgotPasswordSchema } from "./forgot-password-schema";
import { loginSchema } from "./login-schema";
import { registerSchema, registrationFormSchema } from "./register-schema";

export const resetTokenSchema = z
  .string()
  .regex(/^[0-9a-f]{64}$/, validation.invalidLink);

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
      error: validation.mismatch,
    })
    .transform(({ token, password }) => ({ token, password })),
};
