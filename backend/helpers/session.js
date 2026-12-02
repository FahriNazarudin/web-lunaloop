import { createHash, randomUUID } from "node:crypto";
import { production } from "../src/config.js";
import { signToken } from "./jwt.js";

export const cookieName = "lunaloop_session";
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: production,
  path: "/api",
};
export const publicUser = { id: true, name: true, email: true, role: true };

const lifetime = 7 * 24 * 60 * 60;
export const hashToken = (value) =>
  createHash("sha256").update(value).digest("hex");

export async function createSession(tx, userId) {
  const value = signToken(userId, randomUUID(), lifetime);
  const now = Date.now();
  await tx.session.deleteMany({
    where: { userId, expiresAt: { lte: new Date(now) } },
  });
  await tx.session.create({
    data: {
      userId,
      tokenHash: hashToken(value),
      expiresAt: new Date(now + lifetime * 1000),
    },
  });
  return value;
}

export function setSessionCookie(res, value) {
  res.cookie(cookieName, value, { ...cookieOptions, maxAge: lifetime * 1000 });
}
