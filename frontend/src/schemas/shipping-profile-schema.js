import { z } from "zod";

export const maxAddressLength = 1000;
const required = (label) => z.string().trim().min(1, `${label} wajib diisi.`);

export const shippingProfileSchema = z
  .object({
    country: required("Negara tujuan").length(2, "Pilih negara tujuan."),
    phone: z
      .string({ error: "Masukkan nomor telepon yang valid." })
      .min(1, "Nomor telepon wajib diisi.")
      .regex(/^\+[1-9]\d{6,14}$/, "Masukkan nomor telepon yang valid."),
    street: required("Nama jalan dan nomor rumah"),
    city: required("Kota/Kabupaten"),
    village: z.string().trim(),
    district: z.string().trim(),
    province: z.string().trim(),
    postalCode: z.string().trim().max(20),
  })
  .superRefine((data, ctx) => {
    if (data.country !== "ID") return;
    for (const [key, label] of Object.entries({
      village: "Kelurahan",
      district: "Kecamatan",
      province: "Provinsi",
    })) {
      if (!data[key])
        ctx.addIssue({
          code: "custom",
          path: [key],
          message: label + " wajib diisi.",
        });
    }
    if (!/^\d{5}$/.test(data.postalCode))
      ctx.addIssue({
        code: "custom",
        path: ["postalCode"],
        message: "Kode pos harus terdiri dari 5 angka.",
      });
  });
