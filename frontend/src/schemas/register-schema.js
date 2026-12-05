import { z } from "zod";
import { loginSchema } from "./login-schema";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Masukkan nama lengkap.")
    .max(100, "Nama maksimal 100 karakter."),
  email: loginSchema.shape.email,
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .pipe(loginSchema.shape.password),
});
