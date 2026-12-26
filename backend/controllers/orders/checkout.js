import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { priceForVariant } from "../../helpers/product-variants.js";
import { prisma } from "../../src/config.js";
import { createPayment } from "./midtrans.js";
import { shippingOptions } from "./shipping.js";

function coverCount(items) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export async function getShippingOptions(user, itemIds) {
  const rows = await prisma.cartItem.findMany({
    where: { userId: user.id, id: { in: itemIds } },
    select: { quantity: true },
  });
  if (rows.length !== itemIds.length)
    throw {
      name: "CheckoutConflict",
      message: "Keranjang berubah. Muat ulang keranjang.",
    };
  return shippingOptions(user.address, coverCount(rows));
}

export async function createOrder(user, itemIds, requested, appOrigin) {
  const {
    name: recipientName,
    phone: recipientPhone,
    address: shippingAddress,
  } = user;
  if (!recipientPhone || !shippingAddress) {
    return {
      message: "Lengkapi nomor telepon dan alamat di profil sebelum checkout.",
    };
  }

  const selected = itemIds
    ? Prisma.sql`AND "id" IN (${Prisma.join(itemIds.map((id) => Prisma.sql`${id}::uuid`))})`
    : Prisma.empty;
  return prisma.$transaction(
    async (tx) => {
      // Serialize checkouts of the same cart rows and leave concurrent new items in the cart.
      const locked = await tx.$queryRaw`
      SELECT "id" FROM "CartItem" WHERE "userId" = ${user.id}::uuid ${selected}
      ORDER BY "id" FOR UPDATE
    `;
      if (itemIds && locked.length !== itemIds.length) {
        return {
          message:
            "Pilihan produk sudah berubah. Periksa keranjang dan pilih kembali.",
        };
      }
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
          product: {
            select: {
              name: true,
              price: true,
              variantPrices: true,
              status: true,
            },
          },
          category: { select: { name: true } },
        },
      });
      const items = cart.map(({ productId, product, category, quantity }) => ({
        productId,
        productName: product.name,
        categoryName: category.name,
        unitPrice: priceForVariant(product, category.name),
        quantity,
      }));
      if (
        cart.some(({ product }) => product.status !== "active") ||
        items.some(({ unitPrice }) => unitPrice === null)
      ) {
        return {
          message: "Salah satu produk yang dipilih sudah tidak tersedia.",
        };
      }
      const options = shippingOptions(shippingAddress, coverCount(items));
      const shippingQuote = requested
        ? options.find((o) => o.service === requested.service)
        : options[0];
      if (
        !shippingQuote ||
        (requested &&
          (requested.cost !== shippingQuote.cost ||
            requested.quantity !== shippingQuote.quantity))
      ) {
        return {
          message: "Ongkir berubah. Periksa kembali ringkasan belanja.",
        };
      }
      const total = items.reduce(
        (sum, { unitPrice, quantity }) =>
          sum + BigInt(unitPrice) * BigInt(quantity),
        BigInt(shippingQuote.cost),
      );
      if (requested && requested.total !== String(total))
        return { message: "Total berubah. Periksa kembali keranjang." };
      if (total < 1n || total > 2_147_483_647n) {
        return {
          message:
            "Total pesanan di luar batas pembayaran. Sesuaikan keranjang.",
        };
      }

      const order = {
        id: randomUUID(),
        total: Number(total),
        shippingQuote,
        userId: user.id,
        recipientName,
        recipientPhone,
        shippingAddress,
      };
      const { url, payment } = await createPayment(order, user, appOrigin);
      await tx.order.create({
        data: {
          ...order,
          midtransRedirectUrl: url,
          items: {
            create: items,
          },
        },
        select: { id: true },
      });
      await tx.cartItem.deleteMany({ where });
      return { id: order.id, payment };
    },
    { timeout: 15_000 },
  );
}
