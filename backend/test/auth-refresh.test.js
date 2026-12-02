import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import test from "node:test";
import jwt from "jsonwebtoken";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

test(
  "access JWTs expire after 15 minutes and refresh tokens can be revoked",
  {
    skip:
      !testDatabaseUrl && "Set TEST_DATABASE_URL to a migrated test database.",
  },
  async (t) => {
    process.env.DATABASE_URL = testDatabaseUrl;
    process.env.JWT_SECRET = randomBytes(32).toString("hex");
    const { createApp } = await import("../src/app.js");
    const { prisma } = await import("../src/config.js");
    let resetToken;
    const server = createApp(async (_email, token) => {
      resetToken = token;
    }).listen(0, "127.0.0.1");
    const email = `${randomUUID()}@example.test`;
    const password = "pass1234!";
    t.after(async () => {
      try {
        await new Promise((resolve) => server.close(resolve));
        await prisma.user.deleteMany({ where: { email } });
      } finally {
        await prisma.$disconnect();
      }
    });
    await once(server, "listening");

    function request(path, { method = "POST", body, cookie, token } = {}) {
      const headers = {};
      if (cookie) headers.Cookie = cookie;
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body) headers["Content-Type"] = "application/json";
      return fetch(
        `http://127.0.0.1:${server.address().port}/api/auth/${path}`,
        {
          method,
          headers,
          body: JSON.stringify(body),
        },
      );
    }

    const register = await request("register", {
      body: { name: "Refresh test", email, password },
    });
    assert.equal(register.status, 201);
    const cookieHeader = register.headers.get("set-cookie");
    assert.match(cookieHeader, /HttpOnly/i);
    assert.match(cookieHeader, /Path=\/api\/auth/);
    const cookie = cookieHeader.split(";")[0];
    const { user, accessToken, expiresIn } = await register.json();
    const claims = jwt.decode(accessToken);
    assert.equal(claims.sub, user.id);
    assert.equal(claims.exp - claims.iat, 900);
    assert.equal(expiresIn, 900);
    assert.equal((await request("me", { method: "GET", cookie })).status, 401);
    assert.equal(
      (await request("refresh", { token: accessToken })).status,
      401,
    );

    const expired = jwt.sign({}, process.env.JWT_SECRET, {
      issuer: "lunaloop",
      audience: "lunaloop-api",
      subject: user.id,
      expiresIn: -1,
    });
    assert.equal(
      (await request("me", { method: "GET", token: expired })).status,
      401,
    );
    const refreshed = await request("refresh", { cookie });
    assert.equal(refreshed.status, 200);
    const fresh = await refreshed.json();
    assert.notEqual(fresh.accessToken, accessToken);
    assert.deepEqual(
      await (
        await request("me", { method: "GET", token: fresh.accessToken })
      ).json(),
      user,
    );

    const logout = await request("logout", { cookie });
    assert.equal(logout.status, 204);
    assert.match(logout.headers.get("set-cookie"), /^lunaloop_refresh=;/);
    assert.equal((await request("refresh", { cookie })).status, 401);

    const login = await request("login", { body: { email, password } });
    assert.equal(login.status, 200);
    const newCookie = login.headers.get("set-cookie").split(";")[0];
    assert.equal(
      (await request("forgot-password", { body: { email } })).status,
      200,
    );
    assert.ok(resetToken);
    assert.equal(
      (
        await request("reset-password", {
          body: { token: resetToken, password: "newpass1234!" },
        })
      ).status,
      200,
    );
    assert.equal((await request("refresh", { cookie: newCookie })).status, 401);
  },
);
