import assert from "node:assert/strict";
import { test } from "node:test";
import Midtrans from "midtrans-client";

process.env.MIDTRANS_SERVER_KEY = "test-server";
process.env.MIDTRANS_CLIENT_KEY = "SB-Mid-client-test";
process.env.MIDTRANS_IS_PRODUCTION = "false";
process.env.DATABASE_URL = "postgresql://unused@127.0.0.1:1/unused";
process.env.JWT_SECRET = "test-only";
const { createPayment, snapOptions, MidtransUnavailable } =
  await import("../controllers/orders/midtrans.js");

const origin = "https://app.sandbox.midtrans.com";
const payment = {
  token: "test-token",
  clientKey: "SB-Mid-client-test",
  isProduction: false,
};

test("Snap checkout and resuming an order use the same public credentials", async (t) => {
  const url = origin + "/snap/v4/redirection/test-token";
  const create = t.mock.method(
    Midtrans.Snap.prototype,
    "createTransaction",
    async () => ({
      token: payment.token,
      redirect_url: url,
    }),
  );
  const result = await createPayment(
    { id: "order-1", total: 12000 },
    {},
    "https://alias.example.test",
  );
  assert.deepEqual(result, { url, payment });
  assert.equal(
    create.mock.calls[0].arguments[0].callbacks.finish,
    "https://alias.example.test/orders/order-1/thank-you",
  );
  assert.deepEqual(snapOptions(origin + "/snap/v2/vtweb/test-token"), payment);
  assert.equal(
    snapOptions("https://app.midtrans.com/snap/v2/vtweb/test-token"),
    null,
  );
  assert.equal(snapOptions("invalid"), null);
});

test("checkout rejects a different Snap token before the order is saved", async (t) => {
  t.mock.method(Midtrans.Snap.prototype, "createTransaction", async () => ({
    token: "different",
    redirect_url: origin + "/snap/v2/vtweb/test-token",
  }));
  await assert.rejects(
    createPayment({ id: "order-2", total: 12000 }, {}),
    MidtransUnavailable,
  );
});
