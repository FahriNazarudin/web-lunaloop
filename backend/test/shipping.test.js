import { test } from "node:test";
import assert from "node:assert/strict";
import { pack, shippingOptions } from "../controllers/orders/shipping.js";

test("domestic tariffs, old profiles and flagged cities", () => {
  const old = "Jl. Uji\nKelurahan: A\nKecamatan: B\nKode pos: 40286";
  const rates = shippingOptions(old, 1);
  assert.deepEqual(
    rates.map((r) => r.cost),
    [14000],
  );
  assert.equal(rates[0].service, "Pos Reguler");
  assert.equal(
    shippingOptions("Negara: ID\nKode pos: 10110", 10)[0].cost,
    143000,
  );
  assert.equal(
    shippingOptions(
      "Negara: ID\nKode pos: 15157\nKota/Kabupaten: Tangerang",
      1,
    )[0].cost,
    22000,
  );
  assert.deepEqual(shippingOptions("", 0), []);
  for (const address of [
    "",
    "Kode pos: 10110",
    "Negara: ID\nKode pos: 123",
    "Negara: ID\nKode pos: 00000",
    "Negara: ID\nKode pos: 15157\nKota/Kabupaten: Bandung",
    "Negara: ZZ",
    "Negara: AF",
  ])
    assert.throws(() => shippingOptions(address, 1), {
      name: "CheckoutConflict",
    });
});

test("international shipping only compares active services, ignores postcode", () => {
  const options = shippingOptions("Negara: US", 10);
  assert.equal(options.length, 1);
  assert.equal(options[0].service, "Pos Ekspor");
  assert.equal(options[0].estimate, "7–12 hari");
  assert.equal(options[0].cost, 4819437);
  assert.equal(
    shippingOptions("Negara: US\nKode pos: 10110", 10)[0].cost,
    options[0].cost,
  );
});

test("packing handles missing sizes, partial boxes, ties and large orders", () => {
  const box = (capacity, price) => ({ capacity, price });
  assert.equal(pack(1, []), null);
  assert.equal(pack(3, [box(1, 1), box(5, 3), box(3, 3)]).plan[0].capacity, 3);
  assert.equal(pack(4, [box(1, 1), box(5, 4)]).count, 1);
  assert.equal(pack(10, [box(3, 4), box(8, 10), box(13, 16)]).cost, 14);
  const boxes = [
    box(1, 9),
    box(3, 16),
    box(5, 25),
    box(8, 39),
    box(13, 61),
    box(18, 85),
  ];
  const costs = [0];
  for (let n = 1; n <= 2100; n++) {
    costs[n] = Math.min(
      ...boxes.map((b) => b.price + costs[Math.max(0, n - b.capacity)]),
    );
    const { cost, plan } = pack(n, boxes);
    assert.equal(cost, costs[n]);
    assert.equal(
      plan.reduce((s, b) => s + b.covers * b.count, 0),
      n,
    );
    assert.equal(
      plan.reduce((s, b) => s + b.price * b.count, 0),
      cost,
    );
    assert(plan.every((b) => b.covers > 0 && b.covers <= b.capacity));
  }
  assert.equal(pack(2147483647, [box(1, 5)]).cost, 2147483647 * 5);
});
