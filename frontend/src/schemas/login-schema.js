import { z } from "zod";

const emailPattern =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const encoder = new TextEncoder();

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email terlalu panjang.")
    .regex(emailPattern, "Masukkan alamat email yang valid.")
    .refine(
      (value) => value.indexOf("@") <= 64,
      "Nama pengguna email maksimal 64 karakter.",
    ),
  password: z
    .string()
    .min(1, "Masukkan kata sandi.")
    .refine(
      (value) => encoder.encode(value).length <= 72,
      "Kata sandi maksimal 72 byte.",
    ),
});
