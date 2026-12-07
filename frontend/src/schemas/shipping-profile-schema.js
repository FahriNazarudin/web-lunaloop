import { z } from "zod";

export const maxAddressLength = 1000;
const required = (label) => z.string().trim().min(1, `${label} wajib diisi.`);

export const shippingProfileSchema = z.object({
  phone: required("Nomor telepon").refine(
    (phone) =>
      !phone ||
      (/^\+?[0-9][0-9 ()-]{6,23}$/.test(phone) &&
        phone.replace(/\D/g, "").length >= 7),
    "Masukkan nomor telepon yang valid.",
  ),
  street: required("Jalan"),
  village: required("Kelurahan"),
  district: required("Kecamatan"),
  city: required("Kota/Kabupaten"),
  province: required("Provinsi"),
  postalCode: required("Kode pos").refine(
    (code) => !code || /^[0-9]{5}$/.test(code),
    "Kode pos harus terdiri dari 5 angka.",
  ),
});
