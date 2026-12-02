import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import test from "node:test";

const databaseUrl = process.env.TEST_DATABASE_URL;

test(
  "shared product endpoints apply role permissions to reads and writes",
  {
    skip: !databaseUrl && "Set TEST_DATABASE_URL to a migrated test database.",
  },
  async (t) => {
    process.env.DATABASE_URL = databaseUrl;
    process.env.JWT_SECRET = randomBytes(32).toString("hex");
    const { createApp } = await import("../src/app.js");
    const { signAccessToken } = await import("../helpers/jwt.js");
    const { prisma } = await import("../src/config.js");

    const server = createApp().listen(0, "127.0.0.1");
    const suffix = randomUUID();
    const emails = [
      `admin-${suffix}@example.test`,
      `user-${suffix}@example.test`,
    ];
    t.after(async () => {
      try {
        await new Promise((resolve) => server.close(resolve));
        await prisma.product.deleteMany({
          where: { name: { endsWith: suffix } },
        });
        await prisma.user.deleteMany({ where: { email: { in: emails } } });
      } finally {
        await prisma.$disconnect();
      }
    });
    await once(server, "listening");
    const users = await prisma.user.createManyAndReturn({
      data: emails.map((email, index) => ({
        email,
        name: "Admin test",
        role: index === 0 ? "admin" : "user",
        password: "unused",
      })),
    });
    const admin = signAccessToken(
      users.find(({ role }) => role === "admin").id,
    );
    const customer = signAccessToken(
      users.find(({ role }) => role === "user").id,
    );

    async function request(path, { token = admin, method = "GET", body } = {}) {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
      }
      const response = await fetch(
        `http://127.0.0.1:${server.address().port}/api${path}`,
        {
          method,
          headers,
          body,
        },
      );
      return {
        status: response.status,
        data: response.status === 204 ? undefined : await response.json(),
      };
    }

    for (const path of ["/admin/users", "/admin/dashboard"]) {
      assert.equal((await request(path, { token: null })).status, 401);
      assert.equal((await request(path, { token: customer })).status, 403);
    }
    const accountList = (await request("/admin/users")).data.users;
    for (const account of users) {
      assert.ok(
        accountList.some(
          ({ id, role }) => id === account.id && role === account.role,
        ),
      );
    }
    assert.ok(accountList.every((account) => !("password" in account)));
    assert.ok((await request("/admin/dashboard")).data.customerCount >= 1);

    await prisma.product.create({
      data: {
        name: `Kedua ${suffix}`,
        price: 5000,
        description: "Produk uji",
        image: Buffer.alloc(0),
      },
    });

    const body = new FormData();
    body.set("name", `Pertama ${suffix}`);
    body.set("price", "5000");
    body.set("description", "Produk uji");
    const image = await readFile(
      new URL("../prisma/demo-images/mug.webp", import.meta.url),
    );
    body.set("image", new Blob([image], { type: "image/webp" }), "mug.webp");
    const created = await request("/products", { method: "POST", body });
    assert.equal(created.status, 201);
    assert.equal(created.data.status, "active");

    const search = `?keyword=${suffix.toUpperCase()}&page_size=1`;
    const first = (await request(`/products${search}`, { token: customer }))
      .data;
    const second = (
      await request(`/products${search}&page=2`, { token: customer })
    ).data;
    assert.equal(first.hasMore, true);
    assert.equal(second.hasMore, false);
    assert.equal(first.products.length, 1);
    assert.equal(second.products.length, 1);
    assert.notEqual(first.products[0].id, second.products[0].id);

    const path = `/products/${created.data.id}`;
    assert.equal(
      (await request(path, { token: customer })).data.status,
      "active",
    );
    assert.equal((await request(path, { token: "invalid" })).status, 401);
    assert.equal((await request("/admin/products")).status, 404);
    for (const [route, method] of [
      ["/products", "POST"],
      [path, "PUT"],
      [path, "DELETE"],
      [`${path}/reactivate`, "PATCH"],
    ]) {
      assert.equal(
        (await request(route, { method, token: customer })).status,
        403,
      );
      assert.equal((await request(route, { method, token: null })).status, 401);
    }

    assert.equal((await request(path, { method: "DELETE" })).status, 204);
    assert.equal((await request(path, { token: null })).status, 404);
    assert.equal((await request(path, { token: customer })).status, 404);
    assert.equal((await request(path)).data.status, "inactive");
    const all = `/products?keyword=${suffix}`;
    assert.equal((await request(all, { token: null })).data.products.length, 1);
    assert.equal(
      (await request(all, { token: customer })).data.products.length,
      1,
    );
    assert.equal((await request(all)).data.products.length, 2);
    assert.deepEqual(
      (await request(`${all}&is_active=false`)).data.products.map(
        ({ status }) => status,
      ),
      ["inactive"],
    );
    assert.equal(
      (await request(`${all}&is_active=false`, { token: customer })).data
        .products.length,
      0,
    );
    assert.ok((await request("/admin/dashboard")).data.productCount >= 2);

    body.delete("image");
    body.set("name", `Diedit ${suffix}`);
    body.set("price", "6000");
    body.set("description", "Deskripsi baru");
    assert.equal(
      (await request(path, { method: "PUT", body })).data.price,
      6000,
    );
    assert.equal(
      (await request(`${path}/reactivate`, { method: "PATCH" })).status,
      204,
    );
    assert.equal(
      (await request(path, { token: null })).data.name,
      `Diedit ${suffix}`,
    );
  },
);
