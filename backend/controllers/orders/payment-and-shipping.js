import { prisma } from "../../src/config.js";
import {
  getPayment,
  isMidtransTransactionId,
  MidtransUnavailable,
  paymentStatus,
} from "./midtrans.js";

export async function syncPayment(id, { userId, transactionId } = {}) {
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
      const verified = {
        paymentMethod:
          typeof payment.payment_type === "string"
            ? payment.payment_type
            : null,
      };
      if (
        current.paymentStatus === nextStatus &&
        current.midtransStatus === payment.transaction_status &&
        current.midtransTransactionId === payment.transaction_id
      )
        return verified;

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
      return verified;
    },
    { timeout: 15_000 },
  );
}

export async function changeShipping(id, shippingStatus) {
  const order = await prisma.order.findUnique({
    where: { id },
    select: { paymentStatus: true, shippingStatus: true },
  });
  if (!order) return { status: 404 };
  if (order.shippingStatus === shippingStatus) return { status: 204 };

  const shipping = shippingStatus === "shipped";
  const previous = shipping ? "processing" : "shipped";
  if (
    order.shippingStatus !== previous ||
    (shipping && (order.paymentStatus !== "paid" || !(await syncPayment(id))))
  ) {
    return {
      status: 409,
      message: "Pembayaran atau urutan pengiriman belum sesuai.",
    };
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
    return {
      status: 409,
      message: "Status pesanan berubah. Muat ulang daftar pesanan.",
    };
  return { status: 204 };
}
