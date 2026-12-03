import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import Midtrans from "midtrans-client";

const serverKey = "sandbox-test-key";
process.env.MIDTRANS_SERVER_KEY = serverKey;
process.env.MIDTRANS_IS_PRODUCTION = "false";
process.env.JWT_SECRET = "local-test-secret-not-for-application-use";
if (process.env.TEST_DATABASE_URL)
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;

test("only successful Midtrans results count as paid", async () => {
  const { paymentStatus } = await import("../helpers/midtrans.js");
  assert.equal(
    paymentStatus({ transaction_status: "settlement", status_code: "200" }),
    "paid",
  );
  assert.equal(
    paymentStatus({ transaction_status: "settlement", status_code: "201" }),
    "pending",
  );
  assert.equal(
    paymentStatus({
      transaction_status: "capture",
      status_code: "200",
      fraud_status: "challenge",
    }),
    "pending",
  );
  assert.equal(
    paymentStatus({
      transaction_status: "capture",
      status_code: "200",
      fraud_status: "accept",
    }),
    "paid",
  );
  assert.equal(
    paymentStatus({ transaction_status: "authorize", status_code: "200" }),
    "pending",
  );
  assert.equal(paymentStatus({ transaction_status: "refund" }), "refunded");
});

test(
  "cart checkout, authenticated order access, payment reconciliation and shipping",
  {
    skip: !process.env.TEST_DATABASE_URL,
    timeout: 30_000,
  },
  async (t) => {
    const [{ createApp }, { prisma }, { signAccessToken }] = await Promise.all([
      import("../src/app.js"),
      import("../src/config.js"),
      import("../helpers/jwt.js"),
    ]);
    const fixtureId = randomUUID();
    const emails = ["customer", "other", "admin"].map(
      (role) => `${role}-${fixtureId}@example.test`,
    );
    t.after(async () => {
      try {
        await prisma.order.deleteMany({
          where: { user: { email: { in: emails } } },
        });
        await prisma.user.deleteMany({ where: { email: { in: emails } } });
        await prisma.product.deleteMany({ where: { name: fixtureId } });
        await prisma.category.deleteMany({ where: { name: fixtureId } });
      } finally {
        await prisma.$disconnect();
      }
    });
    const [customer, other, admin, category] = await Promise.all([
      ...emails.map((email, index) =>
        prisma.user.create({
          data: {
            name: "Test",
            email,
            password: "unused",
            role: index === 2 ? "admin" : "user",
          },
        }),
      ),
      prisma.category.create({ data: { name: fixtureId } }),
    ]);
    const product = await prisma.product.create({
      data: {
        name: fixtureId,
        price: 25_000,
        description: "Test",
        image: Buffer.from([1]),
      },
    });
    await prisma.cartItem.create({
      data: {
        userId: customer.id,
        productId: product.id,
        categoryId: category.id,
        quantity: 2,
      },
    });

    let refuseCheckout = true;
    const create = t.mock.method(
      Midtrans.Snap.prototype,
      "createTransaction",
      async (payload) => {
        if (refuseCheckout) throw new Error("Simulated Midtrans outage");
        return {
          redirect_url: `https://app.sandbox.midtrans.com/snap/v2/vtweb/${payload.transaction_details.order_id}`,
        };
      },
    );
    let providerResponse;
    let orderLookupMissing = false;
    const transaction = new Midtrans.Snap().transaction;
    const status = t.mock.method(
      Object.getPrototypeOf(transaction),
      "status",
      async (id) => {
        if (
          !providerResponse ||
          (orderLookupMissing && id === providerResponse.order_id)
        ) {
          throw Object.assign(new Error("Payment not found"), {
            httpStatusCode: "404",
          });
        }
        return providerResponse;
      },
    );
    const server = createApp().listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => new Promise((resolve) => server.close(resolve)));

    function call(path, { user, method = "GET", body } = {}) {
      const headers = {};
      if (user) headers.Authorization = `Bearer ${signAccessToken(user.id)}`;
      if (body) headers["Content-Type"] = "application/json";
      return fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
        method,
        headers,
        body: body && JSON.stringify(body),
      });
    }

    const productDetail = await (await call(`/products/${product.id}`)).json();
    assert.equal(productDetail.imageUri, "data:image/webp;base64,AQ==");
    const catalog = await (
      await call(`/products?is_active=true&q=${fixtureId}`)
    ).json();
    assert.equal(catalog.products[0].imageUri, productDetail.imageUri);
    assert.equal((await call(`/products/${product.id}/image`)).status, 404);
    const cart = await (await call("/carts", { user: customer })).json();
    assert.equal(cart.items[0].imageUri, productDetail.imageUri);

    const checkout = {
      user: customer,
      method: "POST",
      body: {
        recipientName: "Pembeli",
        recipientPhone: "08123456789",
        shippingAddress: "Alamat dari client",
        total: 1,
        paymentStatus: "paid",
      },
    };
    assert.equal((await call("/orders/checkout", checkout)).status, 409);
    assert.equal(create.mock.callCount(), 0);
    const profile = {
      phone: "08234567890",
      address: "Jalan Contoh 3, Jakarta",
    };
    const profileUpdate = await call("/auth/me", {
      user: customer,
      method: "PATCH",
      body: { ...profile, role: "admin" },
    });
    assert.equal(profileUpdate.status, 200);
    const account = await (await call("/auth/me", { user: customer })).json();
    assert.equal(account.phone, profile.phone);
    assert.equal(account.address, profile.address);
    assert.equal(account.role, "user");
    assert.equal((await call("/orders/checkout", checkout)).status, 503);
    assert.equal(
      await prisma.cartItem.count({ where: { userId: customer.id } }),
      1,
    );
    refuseCheckout = false;
    const attempts = await Promise.all([
      call("/orders/checkout", checkout),
      call("/orders/checkout", checkout),
    ]);
    assert.deepEqual(
      attempts.map((response) => response.status).sort(),
      [201, 409],
    );
    assert.equal(create.mock.callCount(), 2);
    const { id } = await attempts
      .find((response) => response.status === 201)
      .json();
    const payment = create.mock.calls[1].arguments[0];
    assert.deepEqual(payment.transaction_details, {
      order_id: id,
      gross_amount: 50_000,
    });
    assert.equal(new URL(payment.callbacks.finish).pathname, `/orders/${id}`);
    assert.equal(
      await prisma.cartItem.count({ where: { userId: customer.id } }),
      0,
    );
    await prisma.product.update({
      where: { id: product.id },
      data: { price: 99_000 },
    });

    const detail = `/orders/${id}`;
    const shipping = `/admin/orders/${id}/shipping`;
    const sync = {
      user: customer,
      method: "POST",
      body: { paymentStatus: "paid" },
    };
    const webhook = "/payments/midtrans/webhook";
    const transactionId = randomUUID();
    const signature = createHash("sha512")
      .update(id + "200" + "50000.00" + serverKey)
      .digest("hex");
    const notify = {
      method: "POST",
      body: {
        order_id: id,
        transaction_id: transactionId,
        gross_amount: "50000.00",
        status_code: "200",
        transaction_status: "settlement",
        signature_key: signature,
      },
    };
    const ship = {
      user: admin,
      method: "PATCH",
      body: { shippingStatus: "shipped" },
    };
    const deliver = { ...ship, body: { shippingStatus: "delivered" } };
    assert.equal((await call("/orders")).status, 401);
    assert.equal((await call(detail, { user: other })).status, 404);
    assert.equal(
      (await call(`${detail}/payment-status`, { ...sync, user: other })).status,
      404,
    );
    assert.equal(status.mock.callCount(), 0);
    assert.deepEqual(await (await call("/orders", { user: other })).json(), {
      orders: [],
      hasMore: false,
    });
    assert.equal(
      (await call(shipping, { ...ship, user: customer })).status,
      403,
    );
    assert.equal((await call(shipping, ship)).status, 409);
    const pending = await (await call(`${detail}/payment-status`, sync)).json();
    assert.equal(pending.paymentStatus, "pending");
    assert.equal(pending.items[0].unitPrice, 25_000);
    assert.equal(pending.recipientName, customer.name);
    assert.equal(pending.recipientPhone, profile.phone);
    assert.equal(pending.shippingAddress, profile.address);
    assert.equal(
      (
        await call(webhook, {
          ...notify,
          body: { ...notify.body, signature_key: "0".repeat(128) },
        })
      ).status,
      401,
    );

    providerResponse = {
      order_id: id,
      transaction_id: transactionId,
      gross_amount: "1.00",
      status_code: "200",
      transaction_status: "settlement",
    };
    assert.equal((await call(webhook, notify)).status, 503);
    providerResponse.gross_amount = "50000.00";
    providerResponse.transaction_status = "pending";
    assert.equal((await call(webhook, notify)).status, 200);
    assert.equal(
      (await (await call(detail, { user: customer })).json()).paymentStatus,
      "pending",
    );

    providerResponse.transaction_status = "settlement";
    orderLookupMissing = true;
    assert.equal((await call(webhook, notify)).status, 200);
    assert.equal(status.mock.calls.at(-1).arguments[0], transactionId);
    const paid = await (await call(detail, { user: customer })).json();
    assert.equal(paid.paymentStatus, "paid");
    assert.equal(paid.shippingStatus, "processing");
    assert.equal(paid.redirectUrl, null);
    assert.equal((await call(shipping, deliver)).status, 409);
    assert.equal((await call(shipping, ship)).status, 204);
    assert.equal(
      (
        await call(webhook, {
          ...notify,
          body: { ...notify.body, transaction_status: "pending" },
        })
      ).status,
      200,
    );
    assert.equal((await call(shipping, deliver)).status, 204);
    providerResponse.transaction_status = "refund";
    assert.equal((await call(webhook, notify)).status, 200);
    const adminOrders = await (
      await call("/admin/orders", { user: admin })
    ).json();
    const complete = adminOrders.orders.find((order) => order.id === id);
    assert.equal(complete.paymentStatus, "refunded");
    assert.equal(complete.shippingStatus, "delivered");
    assert.equal(complete.paidAt, paid.paidAt);
    assert.equal(complete.redirectUrl, undefined);
  },
);
