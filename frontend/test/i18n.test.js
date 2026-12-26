import assert from "node:assert/strict";
import { test } from "node:test";
import i18n from "../src/config/i18n.js";
import { translateMessage } from "../src/config/messages.js";
import { registrationFormSchema } from "../src/schemas/register-schema.js";
import { formatAddress } from "../src/utils/format-address.js";
import { formatEstimate } from "../src/pages/orders/preorder.js";

function placeholders(bundle, prefix = "", result = {}) {
  for (const [key, value] of Object.entries(bundle)) {
    const path = prefix + key;
    if (typeof value === "object") {
      placeholders(value, path + ".", result);
      continue;
    }
    assert.ok(value.trim(), path);
    const fields = value.match(/{{\w+}}/g) ?? [];
    // Indonesian only needs the "other" form for cardinal numbers.
    const base = path.replace(/_one$/, "_other");
    if (result[base]) assert.deepEqual(fields.sort(), result[base], path);
    result[base] = fields.sort();
  }
  return result;
}

test("both languages cover the same messages and interpolation fields", () => {
  const id = i18n.getResourceBundle("id", "translation");
  const en = i18n.getResourceBundle("en", "translation");
  assert.deepEqual(placeholders(en), placeholders(id));
});

test("existing form and API errors follow the current language", async () => {
  const result = registrationFormSchema.safeParse({
    firstName: "Dina",
    email: "dina@example.org",
    password: "contoh123",
  });
  const error = result.error.issues[0].message;
  const server = "Pesan belum terkirim. Silakan coba lagi sebentar.";
  await i18n.changeLanguage("en");
  assert.equal(translateMessage(i18n.t, error), "Enter your last name.");
  assert.equal(
    translateMessage(i18n.t, server),
    "We couldn’t send your message. Please try again shortly.",
  );
  assert.equal(
    translateMessage(i18n.t, "Unknown response"),
    "Unknown response",
  );
  await i18n.changeLanguage("id");
  assert.equal(translateMessage(i18n.t, error), error);
  assert.equal(translateMessage(i18n.t, server), server);
});

test("localized order details preserve user data and handle quantities", () => {
  const t = i18n.getFixedT("en");
  const address = "Jl. Melati\nKota/Kabupaten: Bandung\nNegara: ID";
  assert.equal(
    formatAddress(address, t, "en"),
    "Jl. Melati\nCity/Regency: Bandung\nCountry: Indonesia",
  );
  assert.equal(formatEstimate("1–2 hari", t), "1–2 days");
  assert.equal(t("orders.covers", { count: 1 }), "1 cover");
  assert.equal(t("orders.covers", { count: 2 }), "2 covers");
  assert.equal(i18n.getFixedT("id")("orders.covers", { count: 2 }), "2 cover");
});
