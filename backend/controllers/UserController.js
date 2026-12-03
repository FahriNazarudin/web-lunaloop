import { randomBytes } from "node:crypto";
import {
  comparePassword,
  hashPassword,
  validPassword,
} from "../helpers/bcrypt.js";
import { normalizeEmail, validEmail } from "../helpers/email.js";
import { accessTokenLifetime, signAccessToken } from "../helpers/jwt.js";
import {
  accountFields,
  createRefreshToken,
  hashToken,
  publicUser,
  refreshCookieName,
  refreshCookieOptions,
  refreshTokenHash,
  setRefreshCookie,
} from "../helpers/refresh-token.js";
import { prisma } from "../src/config.js";

const resetLifetime = 30 * 60 * 1000;
const fallbackHash = await hashPassword(randomBytes(24).toString("hex"));

function accessCredentials(user) {
  return {
    user,
    accessToken: signAccessToken(user.id),
    expiresIn: accessTokenLifetime,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    const fullName = typeof name === "string" ? name.trim() : "";
    const address = normalizeEmail(email);
    if (
      !fullName ||
      fullName.length > 100 ||
      !validEmail(address) ||
      !validPassword(password)
    ) {
      throw { name: "InvalidRegistration" };
    }

    const hashedPassword = await hashPassword(password);
    const { user, value } = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name: fullName, email: address, password: hashedPassword },
        select: publicUser,
      });
      return { user, value: await createRefreshToken(tx, user.id) };
    });
    setRefreshCookie(res, value);
    res.status(201).json(accessCredentials(user));
  } catch (error) {
    if (error.code === "P2002") {
      return next({ name: "EmailAlreadyRegistered" });
    }
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    const address = normalizeEmail(email);
    if (
      !validEmail(address) ||
      typeof password !== "string" ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw { name: "InvalidLogin" };
    }

    const record = await prisma.user.findUnique({
      where: { email: address },
      select: { ...publicUser, password: true },
    });
    const matches = await comparePassword(
      password,
      record?.password ?? fallbackHash,
    );
    if (!record || !matches) {
      throw { name: "InvalidCredentials" };
    }

    const { password: storedPassword, ...user } = record;
    const value = await prisma.$transaction(async (tx) => {
      // Serialize refresh token creation with password resets on the user row.
      const [latest] =
        await tx.$queryRaw`SELECT "password" FROM "User" WHERE "id" = ${user.id}::uuid FOR UPDATE`;
      return latest?.password === storedPassword
        ? createRefreshToken(tx, user.id)
        : null;
    });
    if (!value) throw { name: "InvalidCredentials" };

    setRefreshCookie(res, value);
    res.json(accessCredentials(user));
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const tokenHash = refreshTokenHash(req.cookies[refreshCookieName]);
    const token = tokenHash
      ? await prisma.refreshToken.findUnique({
          where: { tokenHash, expiresAt: { gt: new Date() } },
          select: { user: { select: publicUser } },
        })
      : null;
    if (!token) throw { name: "SignInAgain" };
    res.json(accessCredentials(token.user));
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const tokenHash = refreshTokenHash(req.cookies[refreshCookieName]);
    if (tokenHash) {
      await prisma.refreshToken.deleteMany({ where: { tokenHash } });
    }
    res.clearCookie(refreshCookieName, refreshCookieOptions).sendStatus(204);
  } catch (error) {
    next(error);
  }
}

export function forgotPassword(sendResetEmail) {
  return async (req, res, next) => {
    try {
      const email = normalizeEmail(req.body?.email);
      if (!validEmail(email)) throw { name: "InvalidResetEmail" };

      const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (user) {
        const value = randomBytes(32).toString("hex");
        const data = {
          tokenHash: hashToken(value),
          expiresAt: new Date(Date.now() + resetLifetime),
        };
        await prisma.passwordReset.upsert({
          where: { userId: user.id },
          update: data,
          create: { ...data, userId: user.id },
        });
        sendResetEmail(email, value).catch((err) =>
          console.error("Pengiriman email reset gagal:", err.message),
        );
      }
      res.json({
        message:
          "Jika email terdaftar, tautan untuk mengganti kata sandi akan dikirim.",
      });
    } catch (error) {
      next(error);
    }
  };
}

export async function resetPassword(req, res, next) {
  try {
    const { token: value, password } = req.body ?? {};
    if (
      typeof value !== "string" ||
      !/^[0-9a-f]{64}$/.test(value) ||
      !validPassword(password)
    ) {
      throw { name: "InvalidPasswordReset" };
    }

    const tokenHash = hashToken(value);
    const reset = await prisma.passwordReset.findUnique({
      where: { tokenHash, expiresAt: { gt: new Date() } },
    });
    if (!reset) throw { name: "UnavailableResetLink" };

    const hashedPassword = await hashPassword(password);
    const changed = await prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordReset.deleteMany({
        where: { tokenHash, expiresAt: { gt: new Date() } },
      });
      if (consumed.count === 0) return false;
      await tx.user.update({
        where: { id: reset.userId },
        data: { password: hashedPassword },
      });
      await tx.refreshToken.deleteMany({ where: { userId: reset.userId } });
      return true;
    });

    if (!changed) throw { name: "UnavailableResetLink" };
    res.clearCookie(refreshCookieName, refreshCookieOptions);
    res.json({
      message: "Kata sandi berhasil diganti. Silakan masuk kembali.",
    });
  } catch (error) {
    next(error);
  }
}

export function me(req, res, next) {
  try {
    res.json(req.user);
  } catch (error) {
    next(error);
  }
}

export async function updateMe(req, res, next) {
  try {
    const input = req.body ?? {};
    const phone = typeof input.phone === "string" ? input.phone.trim() : "";
    const address =
      typeof input.address === "string" ? input.address.trim() : "";
    if (
      !/^\+?[0-9][0-9 ()-]{6,23}$/.test(phone) ||
      phone.replace(/\D/g, "").length < 7 ||
      phone.length > 24 ||
      !address ||
      address.length > 1000 ||
      address.includes("\0")
    ) {
      throw { name: "InvalidShippingProfile" };
    }
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { phone, address },
      select: accountFields,
    });
    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function listUsers(req, res, next) {
  try {
    const { page: rawPage = "1" } = req.query;
    const page = typeof rawPage === "string" ? Number(rawPage) : NaN;
    const pageSize = 50;
    if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) {
      throw { name: "InvalidPage" };
    }
    const users = await prisma.user.findMany({
      select: publicUser,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize + 1,
    });
    res.json({
      users: users.slice(0, pageSize),
      hasMore: users.length > pageSize,
    });
  } catch (error) {
    next(error);
  }
}
