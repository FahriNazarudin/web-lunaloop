import { validation } from "../config/messages.js";
import { z } from "zod";
import { productVariants } from "../shared/product/variants.js";

export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export const maxProductImages = 8;

export const productImageSchema = z
  .file({ error: validation.image })
  .min(1, validation.image)
  .max(5 * 1024 * 1024, validation.size)
  .mime(imageTypes, validation.format);

const price = z
  .string()
  .regex(/^\d+$/, validation.price)
  .refine(
    (value) => Number(value) >= 1 && Number(value) <= 2_000_000_000,
    validation.priceRange,
  );

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, validation.productName)
    .max(120, validation.productLength),
  variantPrices: z.object(
    Object.fromEntries(productVariants.map((name) => [name, price])),
  ),
  description: z
    .string()
    .trim()
    .min(1, validation.productDescription)
    .max(2000, validation.descriptionLength),
  images: z
    .array(
      z.union([
        z.object({ id: z.string(), name: z.string(), imageUri: z.string() }),
        z.object({ id: z.string(), file: productImageSchema }),
      ]),
    )
    .min(1, validation.imageRequired)
    .max(maxProductImages, validation.maxPhotos),
});
