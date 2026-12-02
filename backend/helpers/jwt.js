import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

export const accessTokenLifetime = 15 * 60;

export function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "Isi JWT_SECRET di backend/.env dengan minimal 32 byte acak.",
    );
  }
  return secret;
}

export function signAccessToken(userId) {
  return jwt.sign({}, jwtSecret(), {
    algorithm: "HS256",
    issuer: "lunaloop",
    audience: "lunaloop-api",
    subject: userId,
    jwtid: randomUUID(),
    expiresIn: accessTokenLifetime,
  });
}

export function verifyAccessToken(token) {
  const secret = jwtSecret();
  try {
    return jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer: "lunaloop",
      audience: "lunaloop-api",
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return null;
    throw error;
  }
}
