import { readFile } from "node:fs/promises";
import { hashPassword, validPassword } from "../helpers/bcrypt.js";
import { normalizeEmail, validEmail } from "../helpers/email.js";
import { prisma } from "../src/config.js";

const items = [
  [
    "fe2e2af4-b6e0-4464-a7e5-4c33b3cd8d03",
    "mug",
    "Cangkir Sora",
    89000,
    "Cangkir stoneware bertekstur halus dengan glasir krem berbintik. Pegangannya yang bulat pas untuk menemani kopi pagi atau teh sore.",
  ],
  [
    "8a773897-c327-4294-aa47-b81b3bca6b7f",
    "lamp",
    "Lampu Meja Nara",
    389000,
    "Lampu meja dengan kap linen berlekuk lembut dan kaki kayu gelap. Cahayanya hangat untuk sudut baca atau meja samping tempat tidur.",
  ],
  [
    "930ed591-6696-495b-9fc2-a595ea1424d5",
    "vase",
    "Vas Terra",
    179000,
    "Vas keramik berlapis glasir hijau zaitun dengan leher bertekstur. Cocok untuk satu tangkai, rangkaian sederhana, atau dipajang sendiri.",
  ],
  [
    "cf428940-9494-41a7-a9e1-6eb5c995073d",
    "cushion",
    "Bantal Linen Rami",
    149000,
    "Bantal dekoratif berwarna oat dengan sarung linen bertekstur. Padukan dengan sofa favorit untuk menambah nuansa hangat pada ruang duduk.",
  ],
];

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
    items.map(async ([id, imageName, name, price, description], index) => ({
      id,
      name,
      price,
      description,
      images: {
        create: {
          name: `${imageName}.webp`,
          position: 0,
          data: await readFile(
            new URL(`./demo-images/${imageName}.webp`, import.meta.url),
          ),
        },
      },
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, items.length - index)),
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
  console.info("Katalog contoh tersedia.");
} finally {
  await prisma.$disconnect();
}
