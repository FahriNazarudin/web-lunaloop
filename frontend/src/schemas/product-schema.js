import { z } from "zod";

export const imageTypes = ["image/jpeg", "image/png", "image/webp"];

export const productImageSchema = z
  .file({ error: "Pilih foto produk." })
  .min(1, "Pilih foto produk.")
  .max(5 * 1024 * 1024, "Ukuran gambar maksimal 5 MB.")
  .mime(imageTypes, "Gunakan gambar JPG, PNG, atau WebP.");

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Masukkan nama produk.")
    .max(120, "Nama maksimal 120 karakter."),
  price: z
    .string()
    .regex(/^\d+$/, "Masukkan harga dalam rupiah bulat.")
    .refine(
      (value) => Number(value) >= 1 && Number(value) <= 2_000_000_000,
      "Harga harus antara Rp1 dan Rp2.000.000.000.",
    ),
  description: z
    .string()
    .trim()
    .min(1, "Masukkan deskripsi produk.")
    .max(2000, "Deskripsi maksimal 2.000 karakter."),
  image: productImageSchema,
});

export const editProductSchema = productSchema.extend({
  image: productImageSchema.nullable(),
});
