import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";

process.env.JWT_SECRET = "lunaloop-http-test-secret-not-for-production";
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL || "postgresql://unused@127.0.0.1:1/unused";

let server;
let prisma;

before(async () => {
  const { createApp } = await import("../src/app.js");
  ({ prisma } = await import("../src/config.js"));
  server = createApp(async () => {}).listen(0, "127.0.0.1");
  await once(server, "listening");
});

after(async () => {
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
  await prisma?.$disconnect();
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

const requiresTestDatabase = { skip: !process.env.TEST_DATABASE_URL };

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
    const { id } = await created.json();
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
