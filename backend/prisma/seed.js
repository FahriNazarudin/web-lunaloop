import { readFile } from "node:fs/promises";
import { hashPassword, validPassword } from "../helpers/bcrypt.js";
import { normalizeEmail, validEmail } from "../helpers/email.js";
import { prisma } from "../src/config.js";

const directory = process.argv.includes("--covers") ? "catalog" : "demo-images";
const items = JSON.parse(
  await readFile(
    new URL(`./${directory}/products.json`, import.meta.url),
    "utf8",
  ),
);

async function seedAccounts() {
  const accounts = [];
  for (const [role, prefix, name] of [
    ["admin", "ADMIN", "Admin LunaLoop"],
    ["user", "USER", "Pengguna LunaLoop"],
  ]) {
    const email = normalizeEmail(process.env[`${prefix}_EMAIL`]);
    const password = process.env[`${prefix}_PASSWORD`];
    if (!email && !password) continue;
    if (!validEmail(email) || !validPassword(password)) {
      throw new Error(
        `Isi ${prefix}_EMAIL dan ${prefix}_PASSWORD yang valid di backend/.env.`,
      );
    }
    accounts.push({
      email,
      name,
      role,
      password: await hashPassword(password),
    });
  }

  if (new Set(accounts.map(({ email }) => email)).size !== accounts.length) {
    throw new Error(
      "Gunakan email yang berbeda untuk akun admin dan pengguna.",
    );
  }

  if (accounts.length > 0) {
    await prisma.$transaction(async (tx) => {
      await tx.user.createMany({ data: accounts, skipDuplicates: true });
      const saved = await tx.user.findMany({
        where: { email: { in: accounts.map(({ email }) => email) } },
        select: { email: true, role: true },
      });
      for (const { email, role } of accounts) {
        if (
          !saved.some(
            (account) => account.email === email && account.role === role,
          )
        ) {
          throw new Error(
            `Email ${email} sudah digunakan oleh akun dengan peran lain.`,
          );
        }
      }
    });
    for (const { email, role } of accounts) {
      console.info(`Akun ${role} tersedia untuk ${email}.`);
    }
  }
}

try {
  const resetProducts = process.argv.includes("--reset-products");
  if (!resetProducts) await seedAccounts();

  const rows = await Promise.all(
    items.map(async ({ file, createdAt, ...product }) => ({
      ...product,
      createdAt: new Date(createdAt),
      images: {
        create: {
          name: file,
          position: 0,
          data: await readFile(
            new URL(`./${directory}/${file}`, import.meta.url),
          ),
        },
      },
    })),
  );
  await prisma.$transaction(async (tx) => {
    if (resetProducts) await tx.product.deleteMany();
    for (const row of rows) {
      await tx.product.upsert({
        where: { id: row.id },
        create: row,
        update: {},
      });
    }
  });
  console.info("Seed katalog LunaLoop selesai.");
} finally {
  await prisma.$disconnect();
}
