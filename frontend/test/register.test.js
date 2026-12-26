import test from "node:test";
import assert from "node:assert/strict";
import { registrationFormSchema as schema } from "../src/schemas/register-schema.js";

const account = { email: "dina@example.org", password: "contoh123" };

test("registration submits normalized full names", () => {
  for (const [firstName, lastName, name] of [
    [" Siti   Nur ", " Aisyah ", "Siti Nur Aisyah"],
    ["Éva-Maria", "O’Neill", "Éva-Maria O’Neill"],
    ["李", "明", "李 明"],
  ]) {
    assert.deepEqual(schema.parse({ ...account, firstName, lastName }), {
      ...account,
      name,
    });
  }
});

test("registration requires a last name", () => {
  for (const lastName of [undefined, "", "   "]) {
    const result = schema.safeParse({
      ...account,
      firstName: "Dina",
      lastName,
    });
    assert.equal(result.success, false);
    assert.deepEqual(result.error.issues[0].path, ["lastName"]);
    assert.equal(result.error.issues[0].message, "Masukkan nama belakang.");
  }
});

test("registration reports errors on the relevant name field", () => {
  for (const [firstName, lastName, field] of [
    ["   ", "Putri", "firstName"],
    ["Dina123", "Putri", "firstName"],
    ["Dina", "123", "lastName"],
    ["Dina", "---", "lastName"],
    ["Dina", "Putri!", "lastName"],
    ["A".repeat(99), "B", "lastName"],
  ]) {
    const result = schema.safeParse({ ...account, firstName, lastName });
    assert.equal(result.success, false);
    assert.deepEqual(result.error.issues[0].path, [field]);
  }
  assert.ok(
    schema.safeParse({ ...account, firstName: "A".repeat(98), lastName: "B" })
      .success,
  );
});
