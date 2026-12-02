import jwt from "jsonwebtoken";

export function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "Isi JWT_SECRET di backend/.env dengan minimal 32 byte acak.",
    );
  }
  return secret;
}

export function signToken(userId, sessionId, expiresIn) {
  return jwt.sign({}, jwtSecret(), {
    algorithm: "HS256",
    issuer: "lunaloop",
    subject: userId,
    jwtid: sessionId,
    expiresIn,
  });
}

export function verifyToken(token) {
  const secret = jwtSecret();
  try {
    return jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer: "lunaloop",
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return null;
    throw error;
  }
}
