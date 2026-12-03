import sharp from "sharp";
import { imageUri } from "../helpers/image-uri.js";
import { prisma } from "../src/config.js";

const productFields = {
  id: true,
  name: true,
  price: true,
  description: true,
  createdAt: true,
  status: true,
  image: true,
};

function productData({ image, ...product }) {
  return { ...product, imageUri: imageUri(image) };
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default class ProductController {
  static async getProduct(req, res, next) {
    try {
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
        throw { name: "InvalidPage" };
      }

      const pageSize =
        typeof rawPageSize === "string" ? Number(rawPageSize) : NaN;
      if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
        throw { name: "InvalidPageSize" };
      }
      if (
        !["created_at", "name", "price"].includes(sortBy) ||
        !["asc", "desc"].includes(sortOrder) ||
        (isActive !== undefined && !["true", "false"].includes(isActive))
      ) {
        throw { name: "InvalidProductFilter" };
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
        products: rows.slice(0, pageSize).map(productData),
        hasMore: rows.length > pageSize && page < 1000,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProductById(req, res, next) {
    try {
      res.set("Cache-Control", "private, no-store");
      const admin = req.user?.role === "admin";
      const { id } = req.params;
      const product = uuidPattern.test(id)
        ? await prisma.product.findUnique({
            where: { id, status: admin ? undefined : "active" },
            select: productFields,
          })
        : null;
      if (!product) throw { name: "ProductNotFound" };
      res.json(productData(product));
    } catch (error) {
      next(error);
    }
  }

  static postProduct(req, res, next) {
    return ProductController.save(req, res).catch(next);
  }

  static putProduct(req, res, next) {
    return ProductController.save(req, res, req.params.id).catch(next);
  }

  static async save(req, res, id) {
    if (id && !uuidPattern.test(id)) {
      throw { name: "ProductNotFound" };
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
      throw {
        name: id ? "InvalidProductDetails" : "InvalidNewProductDetails",
      };
    }

    let image;
    try {
      if (req.file) image = await ProductController.convertImage(req.file);
    } catch {
      throw { name: "InvalidProductImage" };
    }

    const data = { name: title, price: amount, description: details, image };
    if (id) {
      try {
        const product = await prisma.product.update({
          where: { id },
          data,
          select: productFields,
        });
        return res.json(productData(product));
      } catch (error) {
        if (error.code !== "P2025") throw error;
        throw { name: "ProductNotFound" };
      }
    }

    const product = await prisma.product.create({
      data,
      select: productFields,
    });
    res
      .location(`${req.baseUrl}/${product.id}`)
      .status(201)
      .json(productData(product));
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

  static deleteProduct(req, res, next) {
    return ProductController.setStatus(req.params.id, "inactive", res).catch(
      next,
    );
  }

  static reactivateProduct(req, res, next) {
    return ProductController.setStatus(req.params.id, "active", res).catch(
      next,
    );
  }

  static async setStatus(id, status, res) {
    const result = uuidPattern.test(id)
      ? await prisma.product.updateMany({ where: { id }, data: { status } })
      : null;
    if (!result?.count) throw { name: "ProductNotFound" };
    res.status(204).end();
  }

  static async listCategories(_req, res, next) {
    try {
      const categories = await prisma.category.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      });
      res.json({ categories });
    } catch (error) {
      next(error);
    }
  }
}
