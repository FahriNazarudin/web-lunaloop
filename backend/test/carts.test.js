import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import test from "node:test";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

test(
  "cart CRUD scopes items to their owner and merges concurrent adds",
  {
    skip:
      !testDatabaseUrl && "Set TEST_DATABASE_URL to a migrated test database.",
  },
  async (t) => {
    process.env.DATABASE_URL = testDatabaseUrl;
    const { createApp } = await import("../src/server.js");
    const { prisma } = await import("../src/config.js");
    const { cookieName, hashToken } = await import("../helpers/session.js");
    const server = createApp().listen(0, "127.0.0.1");
    const userIds = [];
    const categoryIds = [];
    let productId;
    t.after(async () => {
      try {
        await new Promise((resolve) => server.close(resolve));
        await prisma.user.deleteMany({ where: { id: { in: userIds } } });
        if (productId)
          await prisma.product.delete({ where: { id: productId } });
        await prisma.category.deleteMany({
          where: { id: { in: categoryIds } },
        });
      } finally {
        await prisma.$disconnect();
      }
    });
    await once(server, "listening");

    async function createSession() {
      const token = randomBytes(32).toString("hex");
      const { id } = await prisma.user.create({
        data: {
          name: "Cart test",
          email: `${randomUUID()}@example.test`,
          password: "unused",
        },
        select: { id: true },
      });
      userIds.push(id);
      await prisma.session.create({
        data: {
          userId: id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + 60_000),
        },
      });
      return `${cookieName}=${token}`;
    }

    async function request(method, path, cookie, body) {
      const headers = {};
      if (cookie) headers.Cookie = cookie;
      if (body) headers["Content-Type"] = "application/json";
      const response = await fetch(
        `http://127.0.0.1:${server.address().port}/api/carts${path}`,
        {
          method,
          headers,
          body: JSON.stringify(body),
        },
      );
      return {
        status: response.status,
        data: response.status === 204 ? undefined : await response.json(),
      };
    }

    const owner = await createSession();
    const otherUser = await createSession();
    const product = await prisma.product.create({
      data: {
        name: "Cart test product",
        description: "Cart test",
        price: 12500,
        image: Buffer.alloc(0),
      },
      select: { id: true, name: true, price: true },
    });
    productId = product.id;
    for (let index = 0; index < 2; index++) {
      const category = await prisma.category.create({
        data: { name: randomUUID() },
      });
      categoryIds.push(category.id);
    }

    assert.equal((await request("GET", "")).status, 401);
    assert.deepEqual(await request("GET", "", owner), {
      status: 200,
      data: { items: [] },
    });

    const body = { productId, categoryId: categoryIds[0], quantity: 2 };
    assert.equal(
      (await request("POST", "", owner, { ...body, quantity: 0 })).status,
      400,
    );
    assert.equal(
      (await request("POST", "", owner, { ...body, categoryId: randomUUID() }))
        .status,
      404,
    );
    const adds = await Promise.all([
      request("POST", "", owner, { ...body, price: 1 }),
      request("POST", "", owner, body),
    ]);
    assert.deepEqual(
      adds.map(({ status }) => status),
      [200, 200],
    );
    assert.equal(adds[0].data.id, adds[1].data.id);
    assert.equal(adds[0].data.name, product.name);
    assert.equal(adds[0].data.price, product.price);

    const secondCategory = await request("POST", "", owner, {
      ...body,
      categoryId: categoryIds[1],
    });
    assert.equal(secondCategory.status, 200);
    assert.notEqual(secondCategory.data.id, adds[0].data.id);
    assert.equal((await request("GET", "", owner)).data.items.length, 2);

    const path = `/${adds[0].data.id}`;
    assert.equal((await request("GET", path, owner)).data.quantity, 4);
    assert.deepEqual((await request("GET", "", otherUser)).data.items, []);
    assert.equal((await request("GET", path, otherUser)).status, 404);
    assert.equal(
      (await request("PUT", path, otherUser, { quantity: 5 })).status,
      404,
    );
    assert.equal((await request("DELETE", path, otherUser)).status, 404);

    assert.equal(
      (await request("PUT", path, owner, { quantity: 0 })).status,
      400,
    );
    const updated = await request("PUT", path, owner, {
      quantity: 2_147_483_647,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.quantity, 2_147_483_647);
    assert.equal((await request("POST", "", owner, body)).status, 409);
    assert.equal((await request("DELETE", path, owner)).status, 204);
    assert.equal((await request("GET", path, owner)).status, 404);

    await prisma.product.delete({ where: { id: productId } });
    productId = undefined;
    assert.deepEqual((await request("GET", "", owner)).data.items, []);
  },
);
