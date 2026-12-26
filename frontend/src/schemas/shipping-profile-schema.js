import { validation } from "../config/messages.js";
import { z } from "zod";

export const maxAddressLength = 1000;
const required = (key) => z.string().trim().min(1, validation[key]);

export const shippingProfileSchema = z
  .object({
    country: required("country").length(2, validation.chooseCountry),
    phone: z
      .string({ error: validation.phone })
      .min(1, validation.phoneRequired)
      .regex(/^\+[1-9]\d{6,14}$/, validation.phone),
    street: required("street"),
    city: required("city"),
    village: z.string().trim(),
    district: z.string().trim(),
    province: z.string().trim(),
    postalCode: z.string().trim().max(20, validation.postalLength),
  })
  .superRefine((data, ctx) => {
    if (data.country !== "ID") return;
    for (const key of ["village", "district", "province"]) {
      if (!data[key])
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: validation[key],
        });
    }
    if (!/^\d{5}$/.test(data.postalCode))
      ctx.addIssue({
        code: "custom",
        path: ["postalCode"],
        message: validation.postalCode,
      });
  });
