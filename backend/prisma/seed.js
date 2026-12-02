import { readFile } from 'node:fs/promises';
import { hashPassword, validPassword } from '../helpers/bcrypt.js';
import { normalizeEmail, validEmail } from '../helpers/email.js';
import { prisma } from '../src/config.js';

const items = [
  ['mug', 'Cangkir Sora', 89000, 'Cangkir stoneware bertekstur halus dengan glasir krem berbintik. Pegangannya yang bulat pas untuk menemani kopi pagi atau teh sore.'],
  ['lamp', 'Lampu Meja Nara', 389000, 'Lampu meja dengan kap linen berlekuk lembut dan kaki kayu gelap. Cahayanya hangat untuk sudut baca atau meja samping tempat tidur.'],
  ['vase', 'Vas Terra', 179000, 'Vas keramik berlapis glasir hijau zaitun dengan leher bertekstur. Cocok untuk satu tangkai, rangkaian sederhana, atau dipajang sendiri.'],
  ['cushion', 'Bantal Linen Rami', 149000, 'Bantal dekoratif berwarna oat dengan sarung linen bertekstur. Padukan dengan sofa favorit untuk menambah nuansa hangat pada ruang duduk.'],
];

try {
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD;
  if (email || password) {
    if (!validEmail(email) || !validPassword(password)) {
      throw new Error('Isi ADMIN_EMAIL dan ADMIN_PASSWORD yang valid di backend/.env.');
    }
    const current = await prisma.user.findUnique({ where: { email }, select: { role: true } });
    if (current && current.role !== 'ADMIN') {
      throw new Error('Email admin sudah digunakan oleh akun pengguna. Pilih email lain.');
    }
    if (!current) {
      await prisma.user.create({
        data: { email, name: 'Admin LunaLoop', role: 'ADMIN', passwordHash: await hashPassword(password) },
      });
      console.info(`Akun admin dibuat untuk ${email}.`);
    }
  }

  const rows = await Promise.all(items.map(async ([id, name, price, description], index) => ({
    id, name, price, description,
    image: await readFile(new URL(`./demo-images/${id}.webp`, import.meta.url)),
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, items.length - index)),
  })));
  await prisma.product.createMany({ data: rows, skipDuplicates: true });
  console.info('Katalog contoh tersedia.');
} finally {
  await prisma.$disconnect();
}
