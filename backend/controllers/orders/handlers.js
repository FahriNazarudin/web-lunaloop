import sharp from "sharp";
import { prisma } from "../../src/config.js";
import { coverImage, imageUri } from "../../helpers/image-uri.js";
import { createOrder, getShippingOptions } from "./checkout.js";
import {
  isMidtransTransactionId,
  snapOptions,
  verifyNotification,
} from "./midtrans.js";
import { changeShipping, syncPayment } from "./payment-and-shipping.js";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const summaryFields = {
  id: true,
  total: true,
  paymentStatus: true,
  shippingStatus: true,
  createdAt: true,
};
const itemFields = {
  select: {
    id: true,
    productId: true,
    productName: true,
    categoryName: true,
    unitPrice: true,
    quantity: true,
  },
  orderBy: { id: "asc" },
};
const detailFields = {
  ...summaryFields,
  shippingQuote: true,
  recipientName: true,
  recipientPhone: true,
  shippingAddress: true,
  midtransStatus: true,
  paidAt: true,
  items: itemFields,
};

async function withItemImages(orders) {
  const productIds = [
    ...new Set(
      orders.flatMap(({ items }) => items.map(({ productId }) => productId)),
    ),
  ];
  if (!productIds.length) return orders;

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, images: coverImage },
  });
  const images = new Map(
    await Promise.all(
      products.map(async ({ id, images }) => {
        if (!images.length) return [id, null];
        try {
          const thumbnail = await sharp(images[0].data)
            .resize(144, 144, { fit: "inside", withoutEnlargement: true })
            .webp({ quality: 70 })
            .toBuffer();
          return [id, imageUri(thumbnail)];
        } catch {
          return [id, null];
        }
      }),
    ),
  );
  return orders.map((order) => ({
    ...order,
    items: order.items.map((item) => ({
      ...item,
      imageUri: images.get(item.productId) ?? null,
    })),
  }));
}

function selectedIds(body = {}) {
  let itemIds;
  if (Array.isArray(body) || Object.keys(body).length) {
    if (
      !Array.isArray(body.itemIds) ||
      !body.itemIds.length ||
      body.itemIds.some((id) => typeof id !== "string" || !uuidPattern.test(id))
    ) {
      throw { name: "InvalidCheckoutSelection" };
    }
    itemIds = body.itemIds.map((id) => id.toLowerCase());
    if (new Set(itemIds).size !== itemIds.length) {
      throw { name: "InvalidCheckoutSelection" };
    }
  }
  return itemIds;
}

export async function quoteShipping(req, res) {
  const ids = selectedIds(req.body);
  if (!ids) throw { name: "InvalidCheckoutSelection" };
  const options = await getShippingOptions(req.user, ids);
  res.json({
    international: options[0].country !== "ID",
    options: options.map(({ service, cost, estimate }) => ({
      service,
      cost,
      estimate,
    })),
  });
}

export async function checkout(req, res, next) {
  try {
    const result = await createOrder(
      req.user,
      selectedIds(req.body),
      req.body?.shipping,
      req.appOrigin,
    );
    if (result.message) {
      throw { name: "CheckoutConflict", message: result.message };
    }
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function list(req, res, userId) {
  const { page = "1", keyword } = req.query;
  if (typeof page !== "string" || !/^[1-9]\d{0,5}$/.test(page)) {
    throw { name: "InvalidPage" };
  }
  const pageSize = 20;
  const search =
    !userId && typeof keyword === "string" ? keyword.trim().slice(0, 120) : "";
  const where = { userId };
  if (search) {
    where.OR = [
      {
        recipientName: {
          contains: search.replace(/[\\%_]/g, "\\$&"),
          mode: "insensitive",
        },
      },
    ];
    if (uuidPattern.test(search)) where.OR.push({ id: search });
  }
  const orders = await prisma.order.findMany({
    where,
    select: userId ? { ...summaryFields, items: itemFields } : detailFields,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (Number(page) - 1) * pageSize,
    take: pageSize + 1,
  });
  const pageOrders = orders.slice(0, pageSize);
  res.json({
    orders: userId ? await withItemImages(pageOrders) : pageOrders,
    hasMore: orders.length > pageSize,
  });
}

export const listOrders = (req, res, next) =>
  list(req, res, req.user.id).catch(next);
export const listAdminOrders = (req, res, next) => list(req, res).catch(next);

export function getOrder(req, res, next) {
  return sendOrder(req, res, next, null);
}

async function sendOrder(req, res, next, paymentMethod) {
  try {
    const { id } = req.params;
    if (!uuidPattern.test(id)) throw { name: "OrderNotFound" };
    const order = await prisma.order.findUnique({
      where: { id, userId: req.user.id },
      select: { ...detailFields, midtransRedirectUrl: true },
    });
    if (!order) throw { name: "OrderNotFound" };
    const [{ midtransRedirectUrl, ...details }] = await withItemImages([order]);
    const canPay =
      order.paymentStatus === "pending" ||
      (order.paymentStatus === "denied" && !order.paidAt);
    res.json({
      ...details,
      paymentMethod,
      payment: canPay ? snapOptions(midtransRedirectUrl) : null,
    });
  } catch (error) {
    next(error);
  }
}

export async function refreshPayment(req, res, next) {
  try {
    const { id } = req.params;
    if (!uuidPattern.test(id)) throw { name: "OrderNotFound" };
    const verified = await syncPayment(id, { userId: req.user.id });
    return sendOrder(req, res, next, verified?.paymentMethod ?? null);
  } catch (error) {
    next(error);
  }
}

export async function midtransWebhook(req, res, next) {
  try {
    const notification = req.body ?? {};
    const { order_id, transaction_id } = notification;
    if (typeof order_id !== "string" || !verifyNotification(notification)) {
      throw { name: "InvalidMidtransSignature" };
    }
    if (uuidPattern.test(order_id)) {
      if (!isMidtransTransactionId(transaction_id)) {
        throw { name: "InvalidMidtransTransactionId" };
      }
      await syncPayment(order_id, { transactionId: transaction_id });
    }
    res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
}

export async function updateShipping(req, res, next) {
  try {
    const { id } = req.params;
    if (!uuidPattern.test(id)) throw { name: "OrderNotFound" };
    const { shippingStatus } = req.body ?? {};
    if (shippingStatus !== "shipped" && shippingStatus !== "delivered") {
      throw { name: "InvalidShippingStatus" };
    }
    const { status, message } = await changeShipping(id, shippingStatus);
    if (status === 404) throw { name: "OrderNotFound" };
    if (message) throw { name: "ShippingConflict", message };
    res.status(status).end();
  } catch (error) {
    next(error);
  }
}
