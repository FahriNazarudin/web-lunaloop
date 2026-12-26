import { validation } from "../config/messages.js";
import { z } from "zod";

const emailPattern =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const encoder = new TextEncoder();

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, validation.longEmail)
    .regex(emailPattern, validation.email)
    .refine((value) => value.indexOf("@") <= 64, validation.emailName),
  password: z
    .string()
    .min(1, validation.password)
    .refine(
      (value) => encoder.encode(value).length <= 72,
      validation.longPassword,
    ),
});
