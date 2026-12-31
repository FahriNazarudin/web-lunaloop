import { isUtf8 } from "node:buffer";
import sharp from "sharp";
import { coverImage, imageUri, productImages } from "../helpers/image-uri.js";
import { parseVariantPrices, rupiah } from "../helpers/product-variants.js";
import { maxProductImages } from "../middlewares/upload.js";
import { prisma } from "../src/config.js";

const productFields = {
  id: true,
  name: true,
  price: true,
  description: true,
  createdAt: true,
  status: true,
  variantPrices: true,
};

const detailFields = { ...productFields, images: productImages };

function productData({ images, ...product }, includeImages = false) {
  if (!includeImages) {
    return {
      ...product,
      imageUri: images[0] ? imageUri(images[0].data) : null,
    };
  }
  const gallery = images.map(({ data, ...image }) => ({
    ...image,
    imageUri: imageUri(data),
  }));
  return {
    ...product,
    images: gallery,
    imageUri: gallery[0]?.imageUri ?? null,
  };
}

function jsonField(value) {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function imageName(file) {
  // Multipart filenames from browsers arrive as UTF-8 bytes decoded as Latin-1.
  const bytes = Buffer.from(file.originalname, "latin1");
  return (isUtf8(bytes) ? bytes.toString("utf8") : file.originalname).slice(
    0,
    255,
  );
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
        select: { ...productFields, images: coverImage },
        orderBy: [{ [sortField]: sortOrder }, { id: "asc" }],
        skip: (page - 1) * pageSize,
        take: pageSize + 1,
      });
      res.json({
        products: rows
          .slice(0, pageSize)
          .map((product) => productData(product)),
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
            select: detailFields,
          })
        : null;
      if (!product) throw { name: "ProductNotFound" };
      res.json(productData(product, true));
    } catch (error) {
      next(error);
    }
  }

  static async importProducts(req, res, next) {
    try {
      const rows = jsonField(req.body?.products);
      const files = req.files ?? [];
      if (!Array.isArray(rows) || !rows.length)
        throw { name: "InvalidProductDetails" };
      const ids = new Set();
      const used = new Set();
      const records = rows.map((row) => {
        const { id, name, description, variantPrices, photoIndex } = row ?? {};
        if (id !== undefined) {
          if (
            typeof id !== "string" ||
            !uuidPattern.test(id) ||
            ids.has(id.toLowerCase())
          )
            throw { name: "ProductNotFound" };
          ids.add(id.toLowerCase());
        }
        if (photoIndex !== undefined) {
          if (id || !Number.isInteger(photoIndex) || !files[photoIndex])
            throw { name: "InvalidProductImage" };
          used.add(photoIndex);
        }
        const prices = parseVariantPrices(variantPrices);
        if (!prices) throw { name: "InvalidVariantPrices" };
        if (
          typeof name !== "string" ||
          !name.trim() ||
          name.trim().length > 120 ||
          typeof description !== "string" ||
          !description.trim() ||
          description.trim().length > 2000
        )
          throw { name: "InvalidProductDetails" };
        return {
          id,
          photoIndex,
          data: {
            name: name.trim(),
            description: description.trim(),
            variantPrices: prices,
            price: Math.min(...Object.values(prices)),
          },
        };
      });
      if (used.size !== files.length) throw { name: "InvalidProductImage" };
      const images = [];
      try {
        for (const file of files)
          images.push({
            name: imageName(file),
            data: await ProductController.convertImage(file),
            position: 0,
          });
      } catch {
        throw { name: "InvalidProductImage" };
      }
      const plain = [];
      const writes = [];
      for (const { id, photoIndex, data } of records) {
        if (id)
          writes.push(
            prisma.product.update({
              where: { id },
              data,
              select: { id: true },
            }),
          );
        else if (photoIndex !== undefined)
          writes.push(
            prisma.product.create({
              data: { ...data, images: { create: images[photoIndex] } },
              select: { id: true },
            }),
          );
        else plain.push(data);
      }
      if (plain.length) writes.push(prisma.product.createMany({ data: plain }));
      await prisma.$transaction(writes);
      res.json({ count: records.length });
    } catch (error) {
      next(error.code === "P2025" ? { name: "ProductNotFound" } : error);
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
    const { name, price, description, variantPrices, removeImageIds } =
      req.body ?? {};
    const singleFile = req.files?.image?.[0];
    const files = req.files?.images ?? [];
    if (singleFile && (files.length || removeImageIds !== undefined)) {
      throw { name: "InvalidProductImages" };
    }
    const uploads = singleFile ? [singleFile] : files;
    const title = typeof name === "string" ? name.trim() : "";
    const details = typeof description === "string" ? description.trim() : "";
    const prices = parseVariantPrices(jsonField(variantPrices));
    if (variantPrices !== undefined && !prices) {
      throw { name: "InvalidVariantPrices" };
    }
    const amount = prices ? Math.min(...Object.values(prices)) : rupiah(price);
    if (
      !title ||
      title.length > 120 ||
      !details ||
      details.length > 2000 ||
      amount === null ||
      (!id && !uploads.length)
    ) {
      throw {
        name: id ? "InvalidProductDetails" : "InvalidNewProductDetails",
      };
    }

    const removed =
      removeImageIds === undefined ? [] : jsonField(removeImageIds);
    if (
      !Array.isArray(removed) ||
      removed.length > maxProductImages ||
      removed.some(
        (value) => typeof value !== "string" || !uuidPattern.test(value),
      ) ||
      (!id && removed.length)
    ) {
      throw { name: "InvalidProductImages" };
    }
    const removedIds = new Set(removed.map((value) => value.toLowerCase()));
    const images = [];
    try {
      for (const file of uploads) {
        images.push({
          name: imageName(file),
          data: await ProductController.convertImage(file),
        });
      }
    } catch {
      throw { name: "InvalidProductImage" };
    }

    const data = {
      name: title,
      price: amount,
      description: details,
      variantPrices: prices ?? undefined,
    };
    if (id) {
      const product = await prisma.$transaction(async (tx) => {
        // Serialize gallery changes so concurrent edits use the latest image count and order.
        const [current] = await tx.$queryRaw`
          SELECT "variantPrices" FROM "Product" WHERE "id" = ${id}::uuid FOR UPDATE
        `;
        if (!current) throw { name: "ProductNotFound" };
        const saved = await tx.productImage.findMany({
          where: { productId: id },
          select: { id: true, position: true },
          orderBy: productImages.orderBy,
        });
        if (singleFile && saved.length) removedIds.add(saved[0].id);
        const retained = saved.filter((image) => !removedIds.has(image.id));
        if (
          retained.length + images.length < 1 ||
          retained.length + images.length > maxProductImages
        ) {
          throw { name: "InvalidProductImages" };
        }
        const start =
          singleFile && saved.length
            ? saved[0].position
            : (saved.at(-1)?.position ?? -1) + 1;
        return tx.product.update({
          where: { id },
          data: {
            ...data,
            price: !prices && current.variantPrices ? undefined : amount,
            images: {
              deleteMany: { id: { in: [...removedIds] } },
              create: images.map((image, index) => ({
                ...image,
                position: start + index,
              })),
            },
          },
          select: detailFields,
        });
      });
      return res.json(productData(product, true));
    }

    const product = await prisma.product.create({
      data: {
        ...data,
        images: {
          create: images.map((image, position) => ({ ...image, position })),
        },
      },
      select: detailFields,
    });
    res
      .location(`${req.baseUrl}/${product.id}`)
      .status(201)
      .json(productData(product, true));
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
