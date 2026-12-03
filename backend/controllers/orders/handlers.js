import { HttpError } from "../../helpers/http-error.js";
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

function notFound() {
  return new HttpError(404, "Pesanan tidak ditemukan.");
}

export async function checkout(req, res) {
  const result = await createOrder(req.user);
  if (result.message) throw new HttpError(409, result.message);
  res.status(201).json(result);
}

async function list(req, res, userId) {
  const { page = "1" } = req.query;
  if (typeof page !== "string" || !/^[1-9]\d{0,5}$/.test(page)) {
    throw new HttpError(400, "Nomor halaman tidak valid.");
  }
  const pageSize = 20;
  const orders = await prisma.order.findMany({
    where: { userId },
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

export const listOrders = (req, res) => list(req, res, req.user.id);
export const listAdminOrders = (req, res) => list(req, res);

export async function getOrder(req, res) {
  const { id } = req.params;
  if (!uuidPattern.test(id)) throw notFound();
  const order = await prisma.order.findUnique({
    where: { id, userId: req.user.id },
    select: { ...detailFields, midtransRedirectUrl: true },
  });
  if (!order) throw notFound();
  const { midtransRedirectUrl, ...details } = order;
  const canPay =
    order.paymentStatus === "pending" ||
    (order.paymentStatus === "denied" && !order.paidAt);
  res.json({ ...details, redirectUrl: canPay ? midtransRedirectUrl : null });
}

export async function refreshPayment(req, res) {
  const { id } = req.params;
  if (!uuidPattern.test(id)) throw notFound();
  await syncPayment(id, { userId: req.user.id });
  return getOrder(req, res);
}

export async function midtransWebhook(req, res) {
  const notification = req.body ?? {};
  const { order_id, transaction_id } = notification;
  if (typeof order_id !== "string" || !verifyNotification(notification)) {
    throw new HttpError(401, "Tanda tangan Midtrans tidak valid.");
  }
  if (uuidPattern.test(order_id)) {
    if (!isMidtransTransactionId(transaction_id)) {
      throw new HttpError(400, "ID transaksi Midtrans tidak valid.");
    }
    await syncPayment(order_id, { transactionId: transaction_id });
  }
  res.status(200).json({ received: true });
}

export async function updateShipping(req, res) {
  const { id } = req.params;
  if (!uuidPattern.test(id)) throw notFound();
  const { shippingStatus } = req.body ?? {};
  if (shippingStatus !== "shipped" && shippingStatus !== "delivered") {
    throw new HttpError(400, "Status pengiriman tidak valid.");
  }
  const { status, message } = await changeShipping(id, shippingStatus);
  if (status === 404) throw notFound();
  if (message) throw new HttpError(status, message);
  res.status(status).end();
}
