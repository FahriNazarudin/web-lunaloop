import { prisma } from "../src/config.js";
import { HttpError } from "../helpers/http-error.js";
import { verifyAccessToken } from "../helpers/jwt.js";
import { accountFields } from "../helpers/refresh-token.js";

export function optionalAuthentication(req, res, next) {
  if (req.get("Authorization") === undefined) return next();
  return authentication(req, res, next);
}

export async function authentication(req, res, next) {
  const token = req.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  const claims = token ? verifyAccessToken(token) : null;
  if (typeof claims?.sub === "string") {
    const user = await prisma.user.findUnique({
      where: { id: claims.sub },
      select: accountFields,
    });
    if (user) {
      req.user = user;
      return next();
    }
  }
  res.set(
    "WWW-Authenticate",
    token ? 'Bearer error="invalid_token"' : "Bearer",
  );
  throw new HttpError(401, "Silakan masuk terlebih dahulu.");
}
