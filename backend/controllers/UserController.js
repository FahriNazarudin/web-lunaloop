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

export async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  const fullName = typeof name === "string" ? name.trim() : "";
  const address = normalizeEmail(email);
  if (
    !fullName ||
    fullName.length > 100 ||
    !validEmail(address) ||
    !validPassword(password)
  ) {
    return res.status(400).json({
      message:
        "Isi nama dan email yang valid, serta kata sandi minimal 8 karakter dan maksimal 72 byte.",
    });
  }

  try {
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
  } catch (err) {
    if (err.code !== "P2002") throw err;
    res.status(409).json({ message: "Email ini sudah terdaftar." });
  }
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};
  const address = normalizeEmail(email);
  if (
    !validEmail(address) ||
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res
      .status(400)
      .json({ message: "Isi email dan kata sandi yang valid." });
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
    return res.status(401).json({ message: "Email atau kata sandi keliru." });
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
  if (!value)
    return res.status(401).json({ message: "Email atau kata sandi keliru." });

  setRefreshCookie(res, value);
  res.json(accessCredentials(user));
}

export async function refresh(req, res) {
  const tokenHash = refreshTokenHash(req.cookies[refreshCookieName]);
  const token = tokenHash
    ? await prisma.refreshToken.findUnique({
        where: { tokenHash, expiresAt: { gt: new Date() } },
        select: { user: { select: publicUser } },
      })
    : null;
  if (!token) {
    return res.status(401).json({ message: "Silakan masuk kembali." });
  }
  res.json(accessCredentials(token.user));
}

export async function logout(req, res) {
  const tokenHash = refreshTokenHash(req.cookies[refreshCookieName]);
  if (tokenHash) {
    await prisma.refreshToken.deleteMany({ where: { tokenHash } });
  }
  res.clearCookie(refreshCookieName, refreshCookieOptions).sendStatus(204);
}

export function forgotPassword(sendResetEmail) {
  return async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    if (!validEmail(email))
      return res.status(400).json({ message: "Masukkan email yang valid." });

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
  };
}

export async function resetPassword(req, res) {
  const { token: value, password } = req.body ?? {};
  if (
    typeof value !== "string" ||
    !/^[0-9a-f]{64}$/.test(value) ||
    !validPassword(password)
  ) {
    return res
      .status(400)
      .json({ message: "Periksa kembali tautan dan kata sandi baru." });
  }

  const tokenHash = hashToken(value);
  const reset = await prisma.passwordReset.findUnique({
    where: { tokenHash, expiresAt: { gt: new Date() } },
  });
  if (!reset)
    return res
      .status(400)
      .json({ message: "Tautan sudah kedaluwarsa atau telah digunakan." });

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

  if (!changed)
    return res
      .status(400)
      .json({ message: "Tautan sudah kedaluwarsa atau telah digunakan." });
  res.clearCookie(refreshCookieName, refreshCookieOptions);
  res.json({ message: "Kata sandi berhasil diganti. Silakan masuk kembali." });
}

export function me(req, res) {
  res.json(req.user);
}

export async function updateMe(req, res) {
  const input = req.body ?? {};
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const address = typeof input.address === "string" ? input.address.trim() : "";
  if (
    !/^\+?[0-9][0-9 ()-]{6,23}$/.test(phone) ||
    phone.replace(/\D/g, "").length < 7 ||
    phone.length > 24 ||
    !address ||
    address.length > 1000 ||
    address.includes("\0")
  ) {
    return res
      .status(400)
      .json({ message: "Isi nomor telepon dan alamat pengiriman yang valid." });
  }
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { phone, address },
    select: accountFields,
  });
  res.json(user);
}

export async function listUsers(req, res) {
  const { page: rawPage = "1" } = req.query;
  const page = typeof rawPage === "string" ? Number(rawPage) : NaN;
  const pageSize = 50;
  if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) {
    return res.status(400).json({ message: "Nomor halaman tidak valid." });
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
}
