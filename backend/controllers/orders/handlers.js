import { prisma } from "../../src/config.js";
import { createOrder } from "./checkout.js";
import { isMidtransTransactionId, verifyNotification } from "./midtrans.js";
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
const detailFields = {
  ...summaryFields,
  recipientName: true,
  recipientPhone: true,
  shippingAddress: true,
  midtransStatus: true,
  paidAt: true,
  items: {
    select: {
      id: true,
      productId: true,
      productName: true,
      categoryName: true,
      unitPrice: true,
      quantity: true,
    },
    orderBy: { id: "asc" },
  },
};

export async function checkout(req, res, next) {
  try {
    const body = req.body ?? {};
    let itemIds;
    if (Array.isArray(body) || Object.keys(body).length) {
      if (
        !Array.isArray(body.itemIds) ||
        !body.itemIds.length ||
        body.itemIds.some(
          (id) => typeof id !== "string" || !uuidPattern.test(id),
        )
      ) {
        throw { name: "InvalidCheckoutSelection" };
      }
      itemIds = body.itemIds.map((id) => id.toLowerCase());
      if (new Set(itemIds).size !== itemIds.length) {
        throw { name: "InvalidCheckoutSelection" };
      }
    }
    const result = await createOrder(req.user, itemIds);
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
    select: userId ? summaryFields : detailFields,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (Number(page) - 1) * pageSize,
    take: pageSize + 1,
  });
  res.json({
    orders: orders.slice(0, pageSize),
    hasMore: orders.length > pageSize,
  });
}

export const listOrders = (req, res, next) =>
  list(req, res, req.user.id).catch(next);
export const listAdminOrders = (req, res, next) => list(req, res).catch(next);

export async function getOrder(req, res, next) {
  try {
    const { id } = req.params;
    if (!uuidPattern.test(id)) throw { name: "OrderNotFound" };
    const order = await prisma.order.findUnique({
      where: { id, userId: req.user.id },
      select: { ...detailFields, midtransRedirectUrl: true },
    });
    if (!order) throw { name: "OrderNotFound" };
    const { midtransRedirectUrl, ...details } = order;
    const canPay =
      order.paymentStatus === "pending" ||
      (order.paymentStatus === "denied" && !order.paidAt);
    res.json({ ...details, redirectUrl: canPay ? midtransRedirectUrl : null });
  } catch (error) {
    next(error);
  }
}

export async function refreshPayment(req, res, next) {
  try {
    const { id } = req.params;
    if (!uuidPattern.test(id)) throw { name: "OrderNotFound" };
    await syncPayment(id, { userId: req.user.id });
    return getOrder(req, res, next);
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
