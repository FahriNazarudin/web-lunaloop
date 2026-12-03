import { createHash, timingSafeEqual } from "node:crypto";
import Midtrans from "midtrans-client";
import { appUrl } from "../../src/config.js";

const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
const snap = new Midtrans.Snap({ serverKey, isProduction });
snap.httpClient.http_client.defaults.timeout = 4500;
snap.httpClient.http_client.defaults.maxRedirects = 0;

export class MidtransUnavailable extends Error {}

export async function createPayment(order, customer) {
  if (!serverKey) throw new MidtransUnavailable();

  try {
    const url = await snap.createTransactionRedirectUrl({
      transaction_details: { order_id: order.id, gross_amount: order.total },
      customer_details: {
        first_name: customer.name,
        email: customer.email,
        phone: order.recipientPhone,
      },
      credit_card: { secure: true },
      callbacks: { finish: new URL(`/orders/${order.id}`, appUrl).href },
    });
    const origin = isProduction
      ? "https://app.midtrans.com"
      : "https://app.sandbox.midtrans.com";
    if (new URL(url).origin !== origin) throw new MidtransUnavailable();
    return url;
  } catch {
    throw new MidtransUnavailable();
  }
}

export function isMidtransTransactionId(value) {
  return typeof value === "string" && /^[a-z0-9_-]{1,100}$/i.test(value);
}

export function verifyNotification({
  order_id,
  status_code,
  gross_amount,
  signature_key,
}) {
  if (!serverKey) throw new MidtransUnavailable();
  if (
    typeof status_code !== "string" ||
    !/^\d{3}$/.test(status_code) ||
    typeof gross_amount !== "string" ||
    !/^\d+(\.\d{1,2})?$/.test(gross_amount) ||
    typeof signature_key !== "string" ||
    !/^[a-f0-9]{128}$/i.test(signature_key)
  )
    return false;

  const expected = createHash("sha512")
    .update(order_id + status_code + gross_amount + serverKey)
    .digest();
  return timingSafeEqual(expected, Buffer.from(signature_key, "hex"));
}

export async function getPayment(orderId, transactionId) {
  if (!serverKey) throw new MidtransUnavailable();

  try {
    return await snap.transaction.status(orderId);
  } catch (error) {
    const code = Number(error.httpStatusCode);
    if (code !== 404 && (code !== 400 || !transactionId)) {
      throw new MidtransUnavailable();
    }
    if (!transactionId) return null;
  }

  // Some payment methods require the provider's transaction ID for Get Status.
  try {
    return await snap.transaction.status(transactionId);
  } catch (error) {
    if (Number(error.httpStatusCode) === 404) return null;
    throw new MidtransUnavailable();
  }
}

export function paymentStatus({
  transaction_status,
  fraud_status,
  status_code,
}) {
  switch (transaction_status) {
    case "settlement":
      if (
        String(status_code) === "200" &&
        (!fraud_status || fraud_status === "accept")
      ) {
        return "paid";
      }
      return "pending";
    case "capture":
      if (String(status_code) === "200" && fraud_status === "accept")
        return "paid";
      return "pending";
    case "deny":
      return "denied";
    case "cancel":
      return "cancelled";
    case "expire":
      return "expired";
    case "refund":
      return "refunded";
    case "partial_refund":
      return "partially_refunded";
    case "pending":
    case "authorize":
      return "pending";
    default:
      return null;
  }
}
