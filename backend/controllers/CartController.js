import { prisma } from "../src/config.js";
import { imageUri } from "../helpers/image-uri.js";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const maxQuantity = 2_147_483_647;
const productFields = { name: true, price: true, image: true };
const categoryFields = { name: true };
const cartFields = {
  id: true,
  productId: true,
  categoryId: true,
  quantity: true,
  product: { select: productFields },
  category: { select: categoryFields },
};

function isUuid(value) {
  return typeof value === "string" && uuidPattern.test(value);
}

function isQuantity(value) {
  return Number.isInteger(value) && value >= 1 && value <= maxQuantity;
}

function cartItem({ product: { image, ...product }, category, ...item }) {
  return {
    ...item,
    ...product,
    imageUri: imageUri(image),
    categoryName: category.name,
  };
}

export async function listCartItems(req, res, next) {
  try {
    const items = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      select: cartFields,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
    res.json({ items: items.map(cartItem) });
  } catch (error) {
    next(error);
  }
}

export async function getCartItem(req, res, next) {
  try {
    const { id } = req.params;
    if (!isUuid(id)) throw { name: "CartItemNotFound" };
    const item = await prisma.cartItem.findUnique({
      where: { id, userId: req.user.id },
      select: cartFields,
    });
    if (!item) throw { name: "CartItemNotFound" };
    res.json(cartItem(item));
  } catch (error) {
    next(error);
  }
}

export async function addCartItem(req, res, next) {
  try {
    const { productId, categoryId, quantity } = req.body ?? {};
    if (!isUuid(productId) || !isUuid(categoryId) || !isQuantity(quantity)) {
      throw { name: "InvalidCartItem" };
    }

    const [product, category] = await Promise.all([
      prisma.product.findUnique({
        where: { id: productId, status: "active" },
        select: productFields,
      }),
      prisma.category.findUnique({
        where: { id: categoryId },
        select: categoryFields,
      }),
    ]);
    if (!product || !category) {
      throw { name: "ProductOrCategoryNotFound" };
    }

    // One statement merges concurrent adds while keeping the sum in the integer range.
    let item;
    try {
      [item] = await prisma.$queryRaw`
      INSERT INTO "CartItem" ("userId", "productId", "categoryId", "quantity")
      VALUES (${req.user.id}::uuid, ${productId}::uuid, ${categoryId}::uuid, ${quantity}::integer)
      ON CONFLICT ("userId", "productId", "categoryId") DO UPDATE
      SET "quantity" = "CartItem"."quantity" + EXCLUDED."quantity"
      WHERE "CartItem"."quantity" <= ${maxQuantity}::integer - EXCLUDED."quantity"
      RETURNING "id", "productId", "categoryId", "quantity"
    `;
    } catch (error) {
      if (error.code === "P2010" && error.meta?.code === "23503") {
        throw { name: "ProductOrCategoryNotFound" };
      }
      throw error;
    }

    if (!item) {
      throw { name: "CartQuantityLimit" };
    }
    res.json(cartItem({ ...item, product, category }));
  } catch (error) {
    next(error);
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { id } = req.params;
    const { quantity } = req.body ?? {};
    if (!isUuid(id)) throw { name: "CartItemNotFound" };
    if (!isQuantity(quantity)) {
      throw { name: "InvalidCartQuantity" };
    }
    const item = await prisma.cartItem.update({
      where: { id, userId: req.user.id },
      data: { quantity },
      select: cartFields,
    });
    res.json(cartItem(item));
  } catch (error) {
    next(error.code === "P2025" ? { name: "CartItemNotFound" } : error);
  }
}

export async function deleteCartItem(req, res, next) {
  try {
    const { id } = req.params;
    if (!isUuid(id)) throw { name: "CartItemNotFound" };
    const { count } = await prisma.cartItem.deleteMany({
      where: { id, userId: req.user.id },
    });
    if (!count) throw { name: "CartItemNotFound" };
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
