import { prisma } from '../src/config.js';
import { verifyToken } from '../helpers/jwt.js';
import { cookieName, hashToken, publicUser } from '../helpers/session.js';

export async function authentication(req, res, next) {
  const value = req.cookies[cookieName];
  if (typeof value === 'string') {
    // Existing opaque sessions stay valid until their database expiry.
    const legacy = /^[0-9a-f]{64}$/.test(value);
    const claims = legacy ? null : verifyToken(value);
    if (legacy || typeof claims?.sub === 'string') {
      const session = await prisma.session.findUnique({
        where: {
          tokenHash: hashToken(value),
          expiresAt: { gt: new Date() },
          userId: claims?.sub,
        },
        select: { user: { select: publicUser } },
      });
      if (session) {
        req.user = session.user;
        return next();
      }
    }
  }
  res.status(401).json({ message: 'Silakan masuk terlebih dahulu.' });
}
