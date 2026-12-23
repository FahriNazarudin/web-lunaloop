import assert from "node:assert/strict";
import { test } from "node:test";
import {
  productionEnd,
  arrivalEstimate,
} from "../src/pages/orders/preorder.js";

test("PO counts three weekdays after payment in WIB", () => {
  const friday = "2026-12-11T12:00:00+07:00";
  assert.equal(productionEnd(friday).toISOString(), "2026-12-16T05:00:00.000Z");
  assert.equal(arrivalEstimate("2 hari", friday), "7 hari");
  assert.equal(arrivalEstimate("7–12 hari", friday), "12–17 hari");
  assert.equal(arrivalEstimate("Hari yang sama", friday), "5 hari");
  assert.equal(arrivalEstimate("2 hari", null), null);
});

test("Saturday and Sunday payments start on Monday, including after midnight WIB", () => {
  for (const day of [12, 13]) {
    const paidAt = `2026-12-${day}T00:30:00+07:00`;
    assert.equal(
      productionEnd(paidAt).toISOString(),
      "2026-12-15T17:30:00.000Z",
    );
  }
  assert.equal(
    arrivalEstimate("2 hari", "2026-12-14T00:30:00+07:00"),
    "5 hari",
  );
});
