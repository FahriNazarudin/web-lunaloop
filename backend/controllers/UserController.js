import { hashPassword, validPassword } from "../helpers/bcrypt.js";
import { normalizeEmail, validEmail } from "../helpers/email.js";
import { accountFields, publicUser } from "../helpers/refresh-token.js";
import { validAddress, validPhone } from "../helpers/shipping-profile.js";
import { prisma } from "../src/config.js";

const detailFields = { ...accountFields, createdAt: true };
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function userId(req) {
  const { id } = req.params;
  if (!uuidPattern.test(id)) throw { name: "UserNotFound" };
  return id;
}

function parseUserDetails(input, creating) {
  const invalid = { name: "InvalidUserDetails" };
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw invalid;
  const allowed = ["name", "email", "phone", "address"];
  if (creating) allowed.push("password");
  const keys = Object.keys(input);
  if (!keys.length || keys.some((key) => !allowed.includes(key))) throw invalid;

  const data = {};
  if (creating || Object.hasOwn(input, "name")) {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (!name || name.length > 100 || name.includes("\0")) throw invalid;
    data.name = name;
  }
  if (creating || Object.hasOwn(input, "email")) {
    const email = normalizeEmail(input.email);
    if (!validEmail(email)) throw invalid;
    data.email = email;
  }

  for (const [key, validate] of [
    ["phone", validPhone],
    ["address", validAddress],
  ]) {
    if (!Object.hasOwn(input, key)) continue;
    const value = input[key];
    if (value === null) {
      data[key] = null;
    } else if (typeof value === "string" && validate(value.trim())) {
      data[key] = value.trim();
    } else {
      throw invalid;
    }
  }
  return data;
}

export async function listUsers(req, res) {
  const { page: rawPage = "1", role, keyword = "" } = req.query;
  const page = typeof rawPage === "string" ? Number(rawPage) : NaN;
  const pageSize = 50;
  if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) {
    throw { name: "InvalidPage" };
  }
  if (
    (role !== undefined && role !== "user" && role !== "admin") ||
    typeof keyword !== "string" ||
    keyword.length > 120 ||
    keyword.includes("\0")
  ) {
    throw { name: "InvalidUserFilter" };
  }

  const search = keyword.trim().replace(/[\\%_]/g, "\\$&");
  const matches = { contains: search, mode: "insensitive" };
  const users = await prisma.user.findMany({
    where: {
      role,
      OR: search ? [{ name: matches }, { email: matches }] : undefined,
    },
    select: publicUser,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * pageSize,
    take: pageSize + 1,
  });
  res.json({
    users: users.slice(0, pageSize),
    hasMore: users.length > pageSize && page < 1_000_000,
  });
}

export async function getUser(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: userId(req) },
    select: detailFields,
  });
  if (!user) throw { name: "UserNotFound" };
  res.json(user);
}

export async function createUser(req, res) {
  const data = parseUserDetails(req.body, true);
  if (!validPassword(req.body.password)) throw { name: "InvalidRegistration" };
  try {
    const user = await prisma.user.create({
      data: { ...data, password: await hashPassword(req.body.password) },
      select: detailFields,
    });
    res.location(`${req.baseUrl}/${user.id}`).status(201).json(user);
  } catch (error) {
    if (error.code === "P2002") throw { name: "EmailAlreadyRegistered" };
    throw error;
  }
}

export async function updateUser(req, res) {
  const id = userId(req);
  const data = parseUserDetails(req.body, false);
  const where = { id, role: "user" };
  try {
    const user = await prisma.$transaction(async (tx) => {
      const previous = data.email
        ? await tx.$queryRaw`SELECT "email" FROM "User" WHERE "id" = ${id}::uuid FOR UPDATE`
        : [];
      const updated = await tx.user.update({
        where,
        data,
        select: detailFields,
      });
      if (previous.length && previous[0].email !== updated.email) {
        await tx.passwordReset.deleteMany({ where: { userId: id } });
      }
      return updated;
    });
    res.json(user);
  } catch (error) {
    if (error.code === "P2002") throw { name: "EmailAlreadyRegistered" };
    if (error.code === "P2025") throw { name: "UserNotFound" };
    throw error;
  }
}

export async function deleteUser(req, res) {
  const id = userId(req);
  try {
    await prisma.user.delete({
      where: { id, role: "user" },
      select: { id: true },
    });
    res.sendStatus(204);
  } catch (error) {
    if (error.code === "P2003") throw { name: "UserHasOrders" };
    if (error.code === "P2025") throw { name: "UserNotFound" };
    throw error;
  }
}
