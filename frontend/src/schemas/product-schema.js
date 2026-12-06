import { z } from "zod";
import { productVariants } from "../shared/product/variants";

export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export const maxProductImages = 8;

export const productImageSchema = z
  .file({ error: "Pilih foto produk." })
  .min(1, "Pilih foto produk.")
  .max(5 * 1024 * 1024, "Ukuran gambar maksimal 5 MB.")
  .mime(imageTypes, "Gunakan gambar JPG, PNG, atau WebP.");

const price = z
  .string()
  .regex(/^\d+$/, "Masukkan harga dalam rupiah bulat.")
  .refine(
    (value) => Number(value) >= 1 && Number(value) <= 2_000_000_000,
    "Harga harus antara Rp1 dan Rp2.000.000.000.",
  );

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Masukkan nama produk.")
    .max(120, "Nama maksimal 120 karakter."),
  variantPrices: z.object(
    Object.fromEntries(productVariants.map((name) => [name, price])),
  ),
  description: z
    .string()
    .trim()
    .min(1, "Masukkan deskripsi produk.")
    .max(2000, "Deskripsi maksimal 2.000 karakter."),
  images: z
    .array(
      z.union([
        z.object({ id: z.string(), name: z.string(), imageUri: z.string() }),
        z.object({ id: z.string(), file: productImageSchema }),
      ]),
    )
    .min(1, "Tambahkan minimal satu foto produk.")
    .max(maxProductImages, `Maksimal ${maxProductImages} foto per produk.`),
});
