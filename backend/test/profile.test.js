import assert from "node:assert/strict";
import { test } from "node:test";
import { comparePassword, hashPassword } from "../helpers/bcrypt.js";

process.env.DATABASE_URL = "postgresql://unused@127.0.0.1:1/unused";
const { prisma } = await import("../src/config.js");
const { updateMe } = await import("../controllers/AuthController.js");

const user = { id: "customer" };
const fail = (error) => {
  throw error;
};

test("name-only updates leave delivery and authentication data untouched", async () => {
  let changes;
  prisma.user.update = async ({ data }) => {
    changes = data;
    return data;
  };
  await updateMe(
    {
      user,
      body: { name: "  Rani Putri ", role: "admin", password: "ignored" },
    },
    { json() {} },
    fail,
  );
  assert.deepEqual(changes, { name: "Rani Putri" });
  await assert.rejects(updateMe({ user, body: { name: "  " } }, {}, fail), {
    name: "InvalidProfileName",
  });
});

test("changing password checks the existing password, hashes the replacement and rotates refresh tokens", async () => {
  const currentPassword = "current-test-pass";
  const newPassword = "new-test-pass";
  const hash = await hashPassword(currentPassword);
  prisma.user.findUnique = async () => ({ password: hash });
  let replacement;
  const calls = [];
  prisma.$transaction = async (run) =>
    run({
      user: {
        update: async ({ where, data, select }) => {
          assert.deepEqual(where, { id: user.id, password: hash });
          replacement = data.password;
          assert.equal(select.password, undefined);
          assert.equal(data.name, "Rani");
          assert.equal(data.address, "Jalan Melati");
          assert.equal(data.phone, "+6282112345678");
          return { name: data.name };
        },
      },
      passwordReset: {
        deleteMany: async ({ where }) => {
          assert.equal(where.userId, user.id);
          calls.push("reset");
        },
      },
      refreshToken: {
        deleteMany: async ({ where }) => {
          assert.equal(where.userId, user.id);
          if (!where.expiresAt) calls.push("revoke");
        },
        create: async ({ data }) => {
          assert.equal(data.userId, user.id);
          calls.push("new");
        },
      },
    });
  const submit = (body) =>
    updateMe(
      {
        user,
        body: {
          name: "Rani",
          address: "Jalan Melati",
          phone: "+6282112345678",
          ...body,
        },
      },
      {
        cookie() {
          calls.push("cookie");
        },
        json(data) {
          assert.deepEqual(data, { name: "Rani" });
        },
      },
      fail,
    );
  await assert.rejects(submit({ currentPassword: "wrong", newPassword }), {
    name: "IncorrectPassword",
  });
  await assert.rejects(submit({ currentPassword, newPassword: "short" }), {
    name: "InvalidNewPassword",
  });
  assert.equal(replacement, undefined);
  await submit({ currentPassword, newPassword });
  assert.ok(await comparePassword(newPassword, replacement));
  assert.deepEqual(calls, ["reset", "revoke", "new", "cookie"]);
});
