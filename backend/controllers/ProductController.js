import sharp from 'sharp';
import { prisma } from '../src/config.js';

const productFields = { id: true, name: true, price: true, description: true, createdAt: true };

export async function listProducts(req, res) {
  const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
  const page = typeof req.query.page === 'string' ? Number(req.query.page) : 1;
  if (!Number.isInteger(page) || page < 1 || page > 1000) {
    return res.status(400).json({ message: 'Nomor halaman tidak valid.' });
  }

  const pageSize = 12;
  const rows = await prisma.product.findMany({
    where: query ? { name: { contains: query, mode: 'insensitive' } } : undefined,
    select: productFields,
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    skip: (page - 1) * pageSize,
    take: pageSize + 1,
  });
  res.json({ products: rows.slice(0, pageSize), hasMore: rows.length > pageSize && page < 1000 });
}

export async function productImage(req, res) {
  const product = await prisma.product.findUnique({
    where: { id: req.params.id },
    select: { image: true },
  });
  if (!product) return res.status(404).json({ message: 'Gambar tidak ditemukan.' });
  res.set('Cache-Control', 'public, max-age=86400').type('webp').send(Buffer.from(product.image));
}

export async function productDetail(req, res) {
  const product = await prisma.product.findUnique({ where: { id: req.params.id }, select: productFields });
  if (!product) return res.status(404).json({ message: 'Produk tidak ditemukan.' });
  res.json(product);
}

export async function createProduct(req, res) {
  const { name, price, description } = req.body ?? {};
  const title = typeof name === 'string' ? name.trim() : '';
  const details = typeof description === 'string' ? description.trim() : '';
  const amount = typeof price === 'string' && /^\d+$/.test(price) ? Number(price) : NaN;
  if (!title || title.length > 120 || !details || details.length > 2000 ||
      !Number.isInteger(amount) || amount < 1 || amount > 2_000_000_000 || !req.file) {
    return res.status(400).json({ message: 'Isi nama, harga rupiah, deskripsi, dan gambar produk.' });
  }

  let image;
  try {
    const source = sharp(req.file.buffer, { limitInputPixels: 25_000_000 });
    const { format } = await source.metadata();
    if (!['jpeg', 'png', 'webp'].includes(format)) throw new Error('Format gambar tidak didukung');
    image = await source.autoOrient().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 84 }).toBuffer();
  } catch {
    return res.status(400).json({ message: 'Gunakan gambar JPG, PNG, atau WebP hingga 5 MB dan 25 megapiksel.' });
  }

  const product = await prisma.product.create({
    data: { name: title, price: amount, description: details, image },
    select: productFields,
  });
  res.status(201).json(product);
}
