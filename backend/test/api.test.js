import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import Midtrans from "midtrans-client";

process.env.JWT_SECRET = "lunaloop-http-test-secret-not-for-production";
process.env.APP_URL = "https://shop.example.test";
process.env.APP_ALIAS_URL = "https://alias.example.test";
process.env.MIDTRANS_CLIENT_KEY = "SB-Mid-client-test";
process.env.MIDTRANS_SERVER_KEY = "lunaloop-test-key";
process.env.MIDTRANS_IS_PRODUCTION = "false";
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL || "postgresql://unused@127.0.0.1:1/unused";

let server;
let prisma;
let contactMail;

before(async () => {
  const { createApp } = await import("../src/app.js");
  ({ prisma } = await import("../src/config.js"));
  server = createApp(
    async () => {},
    async (mail) => {
      contactMail = mail;
    },
  ).listen(0, "127.0.0.1");
  await once(server, "listening");
});

after(async () => {
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
  await prisma?.$disconnect();
});

test("storefront and alias accept form requests only from trusted origins", async () => {
  for (const origin of [process.env.APP_URL, process.env.APP_ALIAS_URL]) {
    const response = await request("/auth/login", {
      method: "POST",
      headers: { Origin: origin },
    });
    assert.equal(response.status, 400);
    assert.equal(response.headers.get("access-control-allow-origin"), origin);
  }
  const blocked = await request("/auth/login", {
    method: "POST",
    headers: { Origin: "https://unrelated.example.test" },
  });
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get("access-control-allow-origin"), null);
});

test("API errors use JSON for invalid input and unknown routes", async () => {
  const response = await request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    message: "Format atau ukuran permintaan tidak valid.",
  });

  const missing = await request("/missing-route");
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), {
    message: "Alamat API tidak ditemukan.",
  });
});

test("contact form validates messages and delivers them to the store inbox", async () => {
  const send = (body) =>
    request("/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const body = {
    name: "Rani",
    email: "rani@example.com",
    message: "Ada cover thermal?",
  };
  assert.equal((await send({ ...body, message: "  " })).status, 400);
  assert.equal(contactMail, undefined);
  assert.equal((await send(body)).status, 204);
  assert.equal(contactMail.to, "gamelegit96@gmail.com");
  assert.equal(contactMail.replyTo, body.email);
  assert.ok(contactMail.text.includes(body.message));
});

const requiresTestDatabase = { skip: !process.env.TEST_DATABASE_URL };

test(
  "refresh renews only live sessions and preserves the absolute deadline",
  requiresTestDatabase,
  async (t) => {
    const email = `refresh-${randomUUID()}@example.test`;
    t.after(() => prisma.user.deleteMany({ where: { email } }));
    const response = await request("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Ayu",
        email,
        password: "refresh-test-password",
      }),
    });
    assert.equal(response.status, 201);
    const { user, refreshIdleSeconds } = await response.json();
    assert.equal(refreshIdleSeconds, 1800);
    const cookie = response.headers.get("set-cookie").split(";")[0];
    const refresh = () =>
      request("/auth/refresh", {
        method: "POST",
        headers: { Cookie: cookie },
      });
    const token = await prisma.refreshToken.findFirstOrThrow({
      where: { userId: user.id },
    });
    const where = { tokenHash: token.tokenHash };
    const expiring = new Date(Date.now() + 60_000);
    assert.ok(token.idleExpiresAt > expiring);
    await prisma.refreshToken.update({
      where,
      data: { idleExpiresAt: expiring },
    });
    const refreshed = await refresh();
    assert.equal(refreshed.status, 200);
    assert.equal((await refreshed.json()).refreshIdleSeconds, 1800);
    const renewed = await prisma.refreshToken.findUniqueOrThrow({ where });
    assert.ok(renewed.idleExpiresAt > expiring);
    assert.deepEqual(renewed.expiresAt, token.expiresAt);

    const expired = new Date(Date.now() - 1000);
    await prisma.refreshToken.update({
      where,
      data: { idleExpiresAt: expired },
    });
    assert.equal((await refresh()).status, 401);
    assert.equal((await refresh()).status, 401);
    await prisma.refreshToken.update({
      where,
      data: { expiresAt: expired, idleExpiresAt: expiring },
    });
    assert.equal((await refresh()).status, 401);
  },
);

test(
  "a registered customer can sign in and read their profile, with admin access denied",
  requiresTestDatabase,
  async (t) => {
    const email = `customer-${randomUUID()}@example.test`;
    const password = "lunaloop-test-password";
    t.after(() => prisma.user.deleteMany({ where: { email } }));

    function submit(path, body) {
      return request(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }

    const registered = await submit("/auth/register", {
      name: "Pembeli",
      email,
      password,
    });
    assert.equal(registered.status, 201);
    const { user } = await registered.json();
    assert.equal(user.role, "user");
    assert.equal(
      (await submit("/auth/login", { email, password: "wrong" })).status,
      401,
    );

    const signedIn = await submit("/auth/login", { email, password });
    assert.equal(signedIn.status, 200);
    const { accessToken } = await signedIn.json();
    const headers = { Authorization: `Bearer ${accessToken}` };
    const profile = await request("/auth/me", { headers });
    assert.equal(profile.status, 200);
    assert.equal((await profile.json()).id, user.id);

    for (const [path, method] of [
      ["/admin/dashboard", "GET"],
      ["/products", "POST"],
    ]) {
      const forbidden = await request(path, { headers, method });
      assert.equal(forbidden.status, 403, path);
      assert.deepEqual(await forbidden.json(), {
        message: "Halaman ini hanya untuk admin.",
      });
    }
  },
);

test(
  "admin CRUD manages customer data while preserving orders and admin accounts",
  requiresTestDatabase,
  async (t) => {
    const { signAccessToken } = await import("../helpers/jwt.js");
    const { hashToken } = await import("../helpers/refresh-token.js");
    const suffix = randomUUID();
    const adminEmail = `admin-${suffix}@example.test`;
    const email = `customer-${suffix}@example.test`;
    const newEmail = `updated-${suffix}@example.test`;
    let customerId;
    t.after(async () => {
      if (customerId)
        await prisma.order.deleteMany({ where: { userId: customerId } });
      await prisma.user.deleteMany({
        where: { email: { in: [adminEmail, email, newEmail] } },
      });
    });
    const admin = await prisma.user.create({
      data: {
        name: "Admin",
        email: adminEmail,
        password: "unused",
        role: "admin",
      },
    });
    const headers = {
      Authorization: `Bearer ${signAccessToken(admin.id)}`,
      "Content-Type": "application/json",
    };
    const base = "/admin/users";
    const submit = (path, method, data) =>
      request(path, { method, headers, body: JSON.stringify(data) });
    const account = {
      name: "Pelanggan",
      email,
      password: "test-password",
      phone: "+62 812345678",
    };
    assert.equal((await request(base)).status, 401);
    assert.equal(
      (await submit(base, "POST", { ...account, role: "admin" })).status,
      400,
    );

    const created = await submit(base, "POST", account);
    assert.equal(created.status, 201);
    const user = await created.json();
    customerId = user.id;
    const path = `${base}/${user.id}`;
    assert.equal(created.headers.get("Location"), `/api${path}`);
    assert.equal(user.role, "user");
    assert.equal(user.address, null);
    assert.equal(Object.hasOwn(user, "password"), false);
    assert.equal((await submit(base, "POST", account)).status, 409);

    const listed = await request(`${base}?role=user`, { headers });
    assert.equal(listed.status, 200);
    const { users } = await listed.json();
    assert(users.some(({ id }) => id === user.id));
    assert(users.every(({ role }) => role === "user"));

    for (const keyword of ["PELANGGAN", email.toUpperCase()]) {
      const search = await request(
        `${base}?role=user&keyword=${encodeURIComponent(keyword)}`,
        { headers },
      );
      assert.equal(search.status, 200);
      assert((await search.json()).users.some(({ id }) => id === user.id));
    }
    const noMatch = await request(`${base}?role=user&keyword=%25`, { headers });
    assert.equal(noMatch.status, 200);
    assert(!(await noMatch.json()).users.some(({ id }) => id === user.id));

    assert.deepEqual(await (await request(path, { headers })).json(), user);
    assert.equal((await request(`${base}/invalid`, { headers })).status, 404);

    const token = randomUUID().replaceAll("-", "").repeat(2);
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 60_000),
      },
    });
    const changed = await submit(path, "PATCH", {
      email: newEmail,
      phone: null,
    });
    assert.equal(changed.status, 200);
    const updated = await changed.json();
    assert.equal(updated.email, newEmail);
    assert.equal(updated.phone, null);
    assert.equal(updated.name, user.name);
    assert.equal(
      await prisma.passwordReset.count({ where: { userId: user.id } }),
      0,
    );
    assert.equal((await submit(`${base}/${admin.id}`, "DELETE")).status, 404);

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        total: 10000,
        recipientName: user.name,
        recipientPhone: account.phone,
        shippingAddress: "Alamat uji",
        midtransRedirectUrl: "https://example.test/checkout",
      },
    });
    assert.equal((await submit(path, "DELETE")).status, 409);
    await prisma.order.delete({ where: { id: order.id } });
    assert.equal((await submit(path, "DELETE")).status, 204);
    assert.equal((await request(path, { headers })).status, 404);
  },
);

test(
  "creating a product returns its REST location and the catalog reflects admin updates",
  requiresTestDatabase,
  async (t) => {
    const { signAccessToken } = await import("../helpers/jwt.js");
    const name = `Test ${randomUUID()}`;
    const email = `admin-${randomUUID()}@example.test`;
    t.after(async () => {
      await prisma.product.deleteMany({ where: { name } });
      await prisma.user.deleteMany({ where: { email } });
    });
    const admin = await prisma.user.create({
      data: { name: "Admin", email, password: "unused", role: "admin" },
    });
    const headers = { Authorization: `Bearer ${signAccessToken(admin.id)}` };

    const invalid = await request("/products", { method: "POST", headers });
    assert.equal(invalid.status, 400);
    assert.deepEqual(await invalid.json(), {
      message: "Isi nama, harga rupiah, deskripsi, dan gambar produk.",
    });

    const image = new URL("../prisma/demo-images/mug.webp", import.meta.url);
    const product = new FormData();
    product.set("name", name);
    product.set("description", "Produk uji");
    product.set("price", "25000");
    product.set(
      "image",
      new Blob([await readFile(image)], { type: "image/webp" }),
      "mug.webp",
    );
    const created = await request("/products", {
      method: "POST",
      headers,
      body: product,
    });
    assert.equal(created.status, 201);
    const {
      id,
      images: [original],
    } = await created.json();
    const path = `/products/${id}`;
    assert.equal(created.headers.get("Location"), `/api${path}`);

    const detail = await request(path);
    assert.equal(detail.status, 200);
    assert.equal((await detail.json()).price, 25000);

    const updated = await request(path, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ name, description: "Harga baru", price: 30000 }),
    });
    assert.equal(updated.status, 200);
    assert.equal((await updated.json()).price, 30000);

    const variantPrices = {
      "Non-Thermal": 35000,
      Tennis: 40000,
      Thermal: 50000,
    };
    const edit = new FormData();
    edit.set("name", name);
    edit.set("description", "Harga dan foto baru");
    edit.set("variantPrices", JSON.stringify(variantPrices));
    edit.set("removeImageIds", JSON.stringify([original.id]));
    const photo = new Blob([await readFile(image)], { type: "image/webp" });
    edit.append("images", photo, "foto depan.webp");
    edit.append("images", photo, "foto samping.webp");
    const edited = await request(path, { method: "PUT", headers, body: edit });
    assert.equal(edited.status, 200);
    const gallery = await edited.json();
    assert.deepEqual(gallery.variantPrices, variantPrices);
    assert.equal(gallery.price, variantPrices["Non-Thermal"]);
    assert.deepEqual(
      gallery.images.map(({ name }) => name),
      ["foto depan.webp", "foto samping.webp"],
    );
    assert.equal(gallery.imageUri, gallery.images[0].imageUri);

    const updateGallery = (removeImageIds) =>
      request(path, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: "Harga dan foto baru",
          variantPrices,
          removeImageIds,
        }),
      });
    assert.equal(
      (await updateGallery(gallery.images.map(({ id }) => id))).status,
      400,
    );
    const afterRemoval = await updateGallery([gallery.images[0].id]);
    assert.equal(afterRemoval.status, 200);
    assert.deepEqual((await afterRemoval.json()).images, [gallery.images[1]]);
    assert.deepEqual((await (await request(path)).json()).images, [
      gallery.images[1],
    ]);

    assert.equal(
      (await request(path, { method: "DELETE", headers })).status,
      204,
    );
    assert.equal((await request(path)).status, 404);
    const inactive = await request(path, { headers });
    assert.equal(inactive.status, 200);
    assert.equal((await inactive.json()).status, "inactive");
    assert.equal(
      (await request(`${path}/reactivate`, { method: "PATCH", headers }))
        .status,
      204,
    );
    assert.equal((await request(path)).status, 200);
  },
);

test(
  "checkout charges and removes only the selected cart rows",
  requiresTestDatabase,
  async (t) => {
    const { signAccessToken } = await import("../helpers/jwt.js");
    const redirectUrl = "https://app.sandbox.midtrans.com/snap/v2/vtweb/test";
    const payment = t.mock.method(
      Midtrans.Snap.prototype,
      "createTransaction",
      async () => ({ token: "test", redirect_url: redirectUrl }),
    );
    const suffix = randomUUID();
    const emails = [
      `buyer-${suffix}@example.test`,
      `other-${suffix}@example.test`,
    ];
    t.after(async () => {
      await prisma.order.deleteMany({
        where: { user: { email: { in: emails } } },
      });
      await prisma.user.deleteMany({ where: { email: { in: emails } } });
      await prisma.product.deleteMany({ where: { name: suffix } });
    });
    const users = await prisma.user.createManyAndReturn({
      data: emails.map((email) => ({
        name: "Pembeli",
        email,
        password: "unused",
        phone: "08123456789",
        address: "Alamat uji\nKode pos: 10110\nNegara: ID",
      })),
    });
    const buyer = users.find(({ email }) => email === emails[0]);
    const other = users.find(({ email }) => email === emails[1]);
    const category = await prisma.category.findUniqueOrThrow({
      where: { name: "Thermal" },
    });
    const [product, unavailable] = await prisma.$transaction([
      prisma.product.create({
        data: {
          name: suffix,
          description: "Uji",
          price: 15000,
          variantPrices: {
            "Non-Thermal": 15000,
            Tennis: 17000,
            Thermal: 21000,
          },
          images: {
            create: {
              name: "mug.webp",
              position: 0,
              data: await readFile(
                new URL("../prisma/demo-images/mug.webp", import.meta.url),
              ),
            },
          },
        },
      }),
      prisma.product.create({
        data: {
          name: suffix,
          description: "Uji",
          price: 90000,
          status: "inactive",
        },
      }),
    ]);
    const items = await prisma.cartItem.createManyAndReturn({
      data: [
        {
          userId: buyer.id,
          productId: product.id,
          categoryId: category.id,
          quantity: 2,
        },
        {
          userId: buyer.id,
          productId: unavailable.id,
          categoryId: category.id,
          quantity: 1,
        },
        {
          userId: other.id,
          productId: product.id,
          categoryId: category.id,
          quantity: 1,
        },
      ],
    });
    const picked = items.find(
      ({ userId, productId }) =>
        userId === buyer.id && productId === product.id,
    );
    const skipped = items.find(({ productId }) => productId === unavailable.id);
    const foreign = items.find(({ userId }) => userId === other.id);
    const authorization = {
      headers: { Authorization: `Bearer ${signAccessToken(buyer.id)}` },
    };
    const cart = await request("/carts", authorization);
    assert.equal(cart.status, 200);
    assert.equal(
      (await cart.json()).items.find(({ id }) => id === picked.id).price,
      21000,
    );
    const shipping = {
      service: "Pos Reguler",
      cost: 44000,
      quantity: 2,
      total: "86000",
    };
    function checkout(itemIds, quote = shipping) {
      return request("/orders/checkout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${signAccessToken(buyer.id)}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ itemIds, shipping: quote }),
      });
    }
    const estimate = await request("/orders/shipping", {
      method: "POST",
      headers: { ...authorization.headers, "Content-Type": "application/json" },
      body: JSON.stringify({ itemIds: [picked.id] }),
    });
    assert.equal(estimate.status, 200);
    assert.deepEqual(
      (await estimate.json()).options.map((o) => o.cost),
      [44000],
    );
    assert.equal(
      (await checkout([picked.id], { ...shipping, service: "Pos Nextday" }))
        .status,
      409,
    );
    assert.equal(
      (await checkout([picked.id], { ...shipping, cost: 0 })).status,
      409,
    );
    assert.equal(
      (await checkout([picked.id], { ...shipping, total: "42000" })).status,
      409,
    );
    assert.equal((await checkout([])).status, 400);
    assert.equal(
      (await checkout([picked.id, picked.id.toUpperCase()])).status,
      400,
    );
    assert.equal((await checkout([picked.id, foreign.id])).status, 409);
    assert.equal(payment.mock.callCount(), 0);

    const attempts = await Promise.all([
      checkout([picked.id]),
      checkout([picked.id]),
    ]);
    assert.deepEqual(attempts.map(({ status }) => status).sort(), [201, 409]);
    const response = attempts.find(({ status }) => status === 201);
    const result = await response.json();
    assert.deepEqual(result.payment, {
      token: "test",
      clientKey: "SB-Mid-client-test",
      isProduction: false,
    });
    assert.equal(
      new URL(payment.mock.calls[0].arguments[0].callbacks.finish).pathname,
      `/orders/${result.id}/thank-you`,
    );
    assert.equal(payment.mock.callCount(), 1);
    assert.equal(
      payment.mock.calls[0].arguments[0].transaction_details.gross_amount,
      86000,
    );

    const order = await prisma.order.findUnique({
      where: { id: result.id },
      include: { items: true },
    });
    assert.equal(order.total, 86000);
    assert.equal(order.shippingQuote.service, "Pos Reguler");
    assert.equal(order.shippingQuote.cost, 44000);
    assert.equal(order.items[0].unitPrice, 21000);
    assert.equal(order.items[0].categoryName, "Thermal");
    assert.deepEqual(
      order.items.map(({ productId, quantity }) => ({ productId, quantity })),
      [{ productId: product.id, quantity: 2 }],
    );
    const remaining = await prisma.cartItem.findMany({
      where: { id: { in: [picked.id, skipped.id, foreign.id] } },
    });
    assert.deepEqual(
      remaining.map(({ id }) => id).sort(),
      [skipped.id, foreign.id].sort(),
    );

    const orderPath = `/orders/${order.id}`;
    const detail = await request(orderPath, authorization);
    assert.equal(detail.status, 200);
    const { items: orderedItems } = await detail.json();
    assert.match(orderedItems[0].imageUri, /^data:image\/webp;base64,/);
    const list = await request("/orders", authorization);
    assert.equal(list.status, 200);
    assert.deepEqual(
      (await list.json()).orders.find(({ id }) => id === order.id).items,
      orderedItems,
    );

    await prisma.product.delete({ where: { id: product.id } });
    const oldOrder = await request(orderPath, authorization);
    assert.equal(oldOrder.status, 200);
    assert.equal((await oldOrder.json()).items[0].imageUri, null);
  },
);

function request(path, options) {
  return fetch(`http://127.0.0.1:${server.address().port}/api${path}`, options);
}

test("protected routes return a Bearer challenge when credentials are missing or invalid", async () => {
  for (const path of ["/auth/me", "/carts", "/orders", "/admin/dashboard"]) {
    const response = await request(path);

    assert.equal(response.status, 401, path);
    assert.equal(response.headers.get("WWW-Authenticate"), "Bearer", path);
    assert.deepEqual(await response.json(), {
      message: "Silakan masuk terlebih dahulu.",
    });
  }

  const response = await request("/auth/me", {
    headers: { Authorization: "Bearer invalid-token" },
  });
  assert.equal(response.status, 401);
  assert.equal(
    response.headers.get("WWW-Authenticate"),
    'Bearer error="invalid_token"',
  );
});
