import test from "node:test";
import assert from "node:assert/strict";
import { internationalPhone, splitPhone } from "../src/pages/profile/phone.js";
import { shippingProfileSchema } from "../src/schemas/shipping-profile-schema.js";

test("Indonesian mobile numbers display without a trunk prefix or country code", () => {
  assert.deepEqual(splitPhone(null), { country: "ID", number: "" });
  for (const value of [
    "82123456789",
    "0821 2345 6789",
    "6282123456789",
    "+62 821-2345-6789",
  ]) {
    const fields = splitPhone(value);
    assert.deepEqual(fields, { country: "ID", number: "82123456789" });
    assert.equal(
      internationalPhone(fields.number, fields.country),
      "+6282123456789",
    );
  }
});

test("phone country is independent of the delivery country", () => {
  assert.deepEqual(splitPhone("+65 8123 4567", "ID"), {
    country: "SG",
    number: "81234567",
  });
  assert.equal(internationalPhone("81234567", "SG"), "+6581234567");
});

test("rejects an incomplete number and a missing street", () => {
  const result = shippingProfileSchema.safeParse({
    phone: internationalPhone("821", "ID"),
    street: "",
  });
  const errors = result.error.flatten().fieldErrors;
  assert.equal(errors.phone[0], "Masukkan nomor telepon yang valid.");
  assert.equal(errors.street[0], "Nama jalan dan nomor rumah wajib diisi.");
});
