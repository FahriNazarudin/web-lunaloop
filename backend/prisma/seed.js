import { readFile } from "node:fs/promises";
import { hashPassword, validPassword } from "../helpers/bcrypt.js";
import { demoProductIds } from "../helpers/demo-product-ids.js";
import { normalizeEmail, validEmail } from "../helpers/email.js";
import { prisma } from "../src/config.js";

const items = [
  [
    "mug",
    "Cangkir Sora",
    89000,
    "Cangkir stoneware bertekstur halus dengan glasir krem berbintik. Pegangannya yang bulat pas untuk menemani kopi pagi atau teh sore.",
  ],
  [
    "lamp",
    "Lampu Meja Nara",
    389000,
    "Lampu meja dengan kap linen berlekuk lembut dan kaki kayu gelap. Cahayanya hangat untuk sudut baca atau meja samping tempat tidur.",
  ],
  [
    "vase",
    "Vas Terra",
    179000,
    "Vas keramik berlapis glasir hijau zaitun dengan leher bertekstur. Cocok untuk satu tangkai, rangkaian sederhana, atau dipajang sendiri.",
  ],
  [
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

  const category = await prisma.category.findUniqueOrThrow({
    where: { name: "Non-Thermal" },
    select: { id: true },
  });
  const rows = await Promise.all(
    items.map(async ([imageName, name, price, description], index) => ({
      id: demoProductIds.get(imageName),
      categoryId: category.id,
      name,
      price,
      description,
      image: await readFile(
        new URL(`./demo-images/${imageName}.webp`, import.meta.url),
      ),
      createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, items.length - index)),
    })),
  );
  if (resetProducts) {
    await prisma.$transaction([
      prisma.product.deleteMany(),
      prisma.product.createMany({ data: rows }),
    ]);
  } else {
    await prisma.product.createMany({ data: rows, skipDuplicates: true });
  }
  console.info("Katalog contoh tersedia.");
} finally {
  await prisma.$disconnect();
}
