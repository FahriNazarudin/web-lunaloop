import sharp from "sharp";
import { prisma } from "../src/config.js";

const productFields = {
  id: true,
  name: true,
  price: true,
  description: true,
  createdAt: true,
  status: true,
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default class ProductController {
  static async getProduct(req, res) {
    res.set("Cache-Control", "private, no-store");
    const admin = req.user?.role === "admin";
    const {
      q,
      keyword = q,
      page: rawPage = "1",
      page_size: rawPageSize = "12",
      sort_by: sortBy = "created_at",
      sort_order: sortOrder = "desc",
      is_active: isActive,
    } = req.query;
    const query =
      typeof keyword === "string" ? keyword.trim().slice(0, 120) : "";
    const page = typeof rawPage === "string" ? Number(rawPage) : NaN;
    if (!Number.isInteger(page) || page < 1 || page > 1000) {
      return res.status(400).json({ message: "Nomor halaman tidak valid." });
    }

    const pageSize =
      typeof rawPageSize === "string" ? Number(rawPageSize) : NaN;
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      return res.status(400).json({ message: "Ukuran halaman tidak valid." });
    }
    if (
      !["created_at", "name", "price"].includes(sortBy) ||
      !["asc", "desc"].includes(sortOrder) ||
      (isActive !== undefined && !["true", "false"].includes(isActive))
    ) {
      return res.status(400).json({ message: "Filter produk tidak valid." });
    }
    if (!admin && isActive === "false") {
      return res.json({ products: [], hasMore: false });
    }

    const sortField = sortBy === "created_at" ? "createdAt" : sortBy;
    const status = isActive === "false" ? "inactive" : "active";
    const rows = await prisma.product.findMany({
      where: {
        status: admin && isActive === undefined ? undefined : status,
        name: query ? { contains: query, mode: "insensitive" } : undefined,
      },
      select: productFields,
      orderBy: [{ [sortField]: sortOrder }, { id: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize + 1,
    });
    res.json({
      products: rows.slice(0, pageSize),
      hasMore: rows.length > pageSize && page < 1000,
    });
  }

  static async getProductById(req, res) {
    res.set("Cache-Control", "private, no-store");
    const admin = req.user?.role === "admin";
    const { id } = req.params;
    const product = uuidPattern.test(id)
      ? await prisma.product.findUnique({
          where: { id, status: admin ? undefined : "active" },
          select: productFields,
        })
      : null;
    if (!product)
      return res.status(404).json({ message: "Produk tidak ditemukan." });
    res.json(product);
  }

  static async getProductImage(req, res) {
    const { id } = req.params;
    const product = uuidPattern.test(id)
      ? await prisma.product.findUnique({
          where: { id },
          select: { image: true },
        })
      : null;
    if (!product)
      return res.status(404).json({ message: "Gambar tidak ditemukan." });
    res
      .set("Cache-Control", "public, max-age=0, must-revalidate")
      .type("webp")
      .send(Buffer.from(product.image));
  }

  static postProduct(req, res) {
    return ProductController.save(req, res);
  }

  static putProduct(req, res) {
    return ProductController.save(req, res, req.params.id);
  }

  static async save(req, res, id) {
    if (id && !uuidPattern.test(id)) {
      return res.status(404).json({ message: "Produk tidak ditemukan." });
    }
    const { name, price, description } = req.body ?? {};
    const title = typeof name === "string" ? name.trim() : "";
    const details = typeof description === "string" ? description.trim() : "";
    const amount =
      typeof price === "number"
        ? price
        : typeof price === "string" && /^\d+$/.test(price)
          ? Number(price)
          : NaN;
    if (
      !title ||
      title.length > 120 ||
      !details ||
      details.length > 2000 ||
      !Number.isInteger(amount) ||
      amount < 1 ||
      amount > 2_000_000_000 ||
      (!id && !req.file)
    ) {
      return res.status(400).json({
        message: id
          ? "Isi nama, harga rupiah, dan deskripsi produk."
          : "Isi nama, harga rupiah, deskripsi, dan gambar produk.",
      });
    }

    let image;
    try {
      if (req.file) image = await ProductController.convertImage(req.file);
    } catch {
      return res.status(400).json({
        message:
          "Gunakan gambar JPG, PNG, atau WebP hingga 5 MB dan 25 megapiksel.",
      });
    }

    const data = { name: title, price: amount, description: details, image };
    if (id) {
      try {
        const product = await prisma.product.update({
          where: { id },
          data,
          select: productFields,
        });
        return res.json(product);
      } catch (error) {
        if (error.code !== "P2025") throw error;
        return res.status(404).json({ message: "Produk tidak ditemukan." });
      }
    }

    const product = await prisma.product.create({
      data,
      select: productFields,
    });
    res.status(201).json(product);
  }

  static async convertImage(file) {
    const source = sharp(file.buffer, { limitInputPixels: 25_000_000 });
    const { format } = await source.metadata();
    if (!["jpeg", "png", "webp"].includes(format))
      throw new Error("Format gambar tidak didukung");
    return source
      .autoOrient()
      .resize({
        width: 1400,
        height: 1400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 84 })
      .toBuffer();
  }

  static deleteProduct(req, res) {
    return ProductController.setStatus(req.params.id, "inactive", res);
  }

  static reactivateProduct(req, res) {
    return ProductController.setStatus(req.params.id, "active", res);
  }

  static async setStatus(id, status, res) {
    const result = uuidPattern.test(id)
      ? await prisma.product.updateMany({ where: { id }, data: { status } })
      : null;
    if (!result?.count) {
      return res.status(404).json({ message: "Produk tidak ditemukan." });
    }
    res.status(204).end();
  }

  static async listCategories(_req, res) {
    const categories = await prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    res.json({ categories });
  }
}
