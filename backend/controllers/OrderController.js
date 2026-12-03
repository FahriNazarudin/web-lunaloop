import { randomUUID } from "node:crypto";
import {
  createPayment,
  getPayment,
  isMidtransTransactionId,
  MidtransUnavailable,
  paymentStatus,
  verifyNotification,
} from "../helpers/midtrans.js";
import { prisma } from "../src/config.js";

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

function notFound(res) {
  return res.status(404).json({ message: "Pesanan tidak ditemukan." });
}

export async function checkout(req, res) {
  const {
    name: recipientName,
    phone: recipientPhone,
    address: shippingAddress,
  } = req.user;
  if (!recipientPhone || !shippingAddress) {
    return res.status(409).json({
      message: "Lengkapi nomor telepon dan alamat di profil sebelum checkout.",
    });
  }

  const result = await prisma.$transaction(
    async (tx) => {
      // Serialize checkouts of the same cart rows and leave concurrent new items in the cart.
      const locked = await tx.$queryRaw`
      SELECT "id" FROM "CartItem" WHERE "userId" = ${req.user.id}::uuid
      ORDER BY "id" FOR UPDATE
    `;
      if (!locked.length)
        return {
          message: "Keranjang kosong. Periksa riwayat jika sudah checkout.",
        };
      const where = { id: { in: locked.map(({ id }) => id) } };
      const cart = await tx.cartItem.findMany({
        where,
        select: {
          productId: true,
          quantity: true,
          product: { select: { name: true, price: true, status: true } },
          category: { select: { name: true } },
        },
      });
      if (cart.some(({ product }) => product.status !== "active")) {
        return {
          message: "Hapus produk yang sudah tidak tersedia dari keranjang.",
        };
      }
      const total = cart.reduce(
        (sum, { product, quantity }) =>
          sum + BigInt(product.price) * BigInt(quantity),
        0n,
      );
      if (total < 1n || total > 2_147_483_647n) {
        return {
          message:
            "Total pesanan di luar batas pembayaran. Sesuaikan keranjang.",
        };
      }

      const order = {
        id: randomUUID(),
        total: Number(total),
        userId: req.user.id,
        recipientName,
        recipientPhone,
        shippingAddress,
      };
      const redirectUrl = await createPayment(order, req.user);
      await tx.order.create({
        data: {
          ...order,
          midtransRedirectUrl: redirectUrl,
          items: {
            create: cart.map(({ productId, product, category, quantity }) => ({
              productId,
              productName: product.name,
              categoryName: category.name,
              unitPrice: product.price,
              quantity,
            })),
          },
        },
        select: { id: true },
      });
      await tx.cartItem.deleteMany({ where });
      return { id: order.id, redirectUrl };
    },
    { timeout: 15_000 },
  );

  if (result.message) return res.status(409).json(result);
  res.status(201).json(result);
}

async function list(req, res, userId) {
  const { page = "1" } = req.query;
  if (typeof page !== "string" || !/^[1-9]\d{0,5}$/.test(page)) {
    return res.status(400).json({ message: "Nomor halaman tidak valid." });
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
  if (!uuidPattern.test(id)) return notFound(res);
  const order = await prisma.order.findUnique({
    where: { id, userId: req.user.id },
    select: { ...detailFields, midtransRedirectUrl: true },
  });
  if (!order) return notFound(res);
  const { midtransRedirectUrl, ...details } = order;
  const canPay =
    order.paymentStatus === "pending" ||
    (order.paymentStatus === "denied" && !order.paidAt);
  res.json({ ...details, redirectUrl: canPay ? midtransRedirectUrl : null });
}

async function syncPayment(id, { userId, transactionId } = {}) {
  return prisma.$transaction(
    async (tx) => {
      // Lock before the provider read so two notifications cannot apply in reverse order.
      const order = await tx.order.findUnique({
        where: { id, userId },
        select: { id: true },
      });
      if (!order) return false;
      await tx.$queryRaw`SELECT "id" FROM "Order" WHERE "id" = ${order.id}::uuid FOR UPDATE`;
      const current = await tx.order.findUniqueOrThrow({
        where: { id: order.id },
      });
      const providerId = current.paidAt
        ? current.midtransTransactionId
        : transactionId || current.midtransTransactionId;
      const payment = await getPayment(order.id, providerId);
      if (!payment) {
        if (transactionId) throw new MidtransUnavailable();
        return false;
      }
      if (
        payment.order_id !== order.id ||
        !isMidtransTransactionId(payment.transaction_id) ||
        !/^\d+(\.0+)?$/.test(String(payment.gross_amount)) ||
        Number(payment.gross_amount) !== current.total ||
        (payment.currency !== undefined && payment.currency !== "IDR")
      ) {
        throw new MidtransUnavailable();
      }
      const nextStatus = paymentStatus(payment);
      if (!nextStatus) return false;
      // A declined Snap attempt may arrive after a different attempt was paid.
      if (
        current.paidAt &&
        current.midtransTransactionId !== payment.transaction_id
      )
        return false;
      if (
        current.paymentStatus === nextStatus &&
        current.midtransStatus === payment.transaction_status &&
        current.midtransTransactionId === payment.transaction_id
      )
        return true;

      let shippingStatus = current.shippingStatus;
      if (nextStatus === "paid") shippingStatus ??= "processing";
      else if (shippingStatus === "processing") shippingStatus = null;
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: nextStatus,
          midtransTransactionId: payment.transaction_id,
          midtransStatus: payment.transaction_status,
          shippingStatus,
          paidAt: current.paidAt ?? (nextStatus === "paid" ? new Date() : null),
        },
      });
      return true;
    },
    { timeout: 15_000 },
  );
}

export async function refreshPayment(req, res) {
  const { id } = req.params;
  if (!uuidPattern.test(id)) return notFound(res);
  await syncPayment(id, { userId: req.user.id });
  return getOrder(req, res);
}

export async function midtransWebhook(req, res) {
  const notification = req.body ?? {};
  const { order_id, transaction_id } = notification;
  if (typeof order_id !== "string" || !verifyNotification(notification)) {
    return res
      .status(401)
      .json({ message: "Tanda tangan Midtrans tidak valid." });
  }
  if (uuidPattern.test(order_id)) {
    if (!isMidtransTransactionId(transaction_id)) {
      return res
        .status(400)
        .json({ message: "ID transaksi Midtrans tidak valid." });
    }
    await syncPayment(order_id, { transactionId: transaction_id });
  }
  res.status(200).json({ received: true });
}

export async function updateShipping(req, res) {
  const { id } = req.params;
  if (!uuidPattern.test(id)) return notFound(res);
  const { shippingStatus } = req.body ?? {};
  if (shippingStatus !== "shipped" && shippingStatus !== "delivered") {
    return res.status(400).json({ message: "Status pengiriman tidak valid." });
  }
  const order = await prisma.order.findUnique({
    where: { id },
    select: { paymentStatus: true, shippingStatus: true },
  });
  if (!order) return notFound(res);
  if (order.shippingStatus === shippingStatus) return res.status(204).end();

  const shipping = shippingStatus === "shipped";
  const previous = shipping ? "processing" : "shipped";
  if (
    order.shippingStatus !== previous ||
    (shipping && (order.paymentStatus !== "paid" || !(await syncPayment(id))))
  ) {
    return res
      .status(409)
      .json({ message: "Pembayaran atau urutan pengiriman belum sesuai." });
  }
  const { count } = await prisma.order.updateMany({
    where: {
      id,
      shippingStatus: previous,
      paymentStatus: shipping ? "paid" : undefined,
    },
    data: { shippingStatus },
  });
  if (!count)
    return res
      .status(409)
      .json({ message: "Status pesanan berubah. Muat ulang daftar pesanan." });
  res.status(204).end();
}
