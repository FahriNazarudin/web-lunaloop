import { createHash, randomBytes } from "node:crypto";
import { production } from "../src/config.js";

export const refreshCookieName = "lunaloop_refresh";
export const refreshCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: production,
  path: "/api/auth",
};
export const publicUser = { id: true, name: true, email: true, role: true };
export const accountFields = { ...publicUser, phone: true, address: true };

const lifetime = 7 * 24 * 60 * 60 * 1000;
export const refreshIdleSeconds = 30 * 60;
export const idleDeadline = (now) => new Date(now + refreshIdleSeconds * 1000);
export const hashToken = (value) =>
  createHash("sha256").update(value).digest("hex");

export function refreshTokenHash(value) {
  return typeof value === "string" && /^llrt_[0-9a-f]{64}$/.test(value)
    ? hashToken(value)
    : null;
}

export async function createRefreshToken(tx, userId) {
  const value = `llrt_${randomBytes(32).toString("hex")}`;
  const now = Date.now();
  await tx.refreshToken.deleteMany({
    where: {
      userId,
      OR: [
        { expiresAt: { lte: new Date(now) } },
        { idleExpiresAt: { lte: new Date(now) } },
      ],
    },
  });
  await tx.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(value),
      expiresAt: new Date(now + lifetime),
      idleExpiresAt: idleDeadline(now),
    },
  });
  return value;
}

export function setRefreshCookie(res, value) {
  res.cookie(refreshCookieName, value, {
    ...refreshCookieOptions,
    maxAge: lifetime,
  });
}
