import { Package } from "lucide-react";
import { cn } from "../../lib/utils";
import { formatPrice } from "../../utils/format-idr";

export const paymentLabels = {
  pending: "Belum lunas",
  paid: "Lunas",
  denied: "Pembayaran ditolak",
  cancelled: "Pembayaran dibatalkan",
  expired: "Pembayaran kedaluwarsa",
  refunded: "Dana dikembalikan",
  partially_refunded: "Dana dikembalikan sebagian",
};
const shippingLabels = {
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Sampai di lokasi",
};
export const orderDate = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

export function OrderStatus({ order, compact = false }) {
  return (
    <dl className={`flex flex-wrap gap-x-8 gap-y-2 ${compact ? "" : "my-3"}`}>
      <div>
        <dt className="text-sm text-muted">Pembayaran</dt>
        <dd className="font-semibold">{paymentLabels[order.paymentStatus]}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted">Pengiriman</dt>
        <dd className="font-semibold">
          {shippingLabels[order.shippingStatus] || "Belum diproses"}
        </dd>
      </div>
    </dl>
  );
}

export function OrderItems({ items, columnDivider = false }) {
  return (
    <ul
      className={cn(
        "divide-y divide-outline",
        columnDivider && "grid grid-cols-[minmax(0,1fr)_auto]",
      )}
      aria-label="Produk yang dipesan"
    >
      {items.map((item) => (
        <li
          key={item.id}
          className={
            columnDivider
              ? "col-span-2 grid grid-cols-[subgrid]"
              : "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"
          }
        >
          <div
            className={cn(
              "flex min-w-0 flex-1 items-center gap-3",
              columnDivider && "py-3 pe-3",
            )}
          >
            {item.imageUri ? (
              <img
                src={item.imageUri}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                className="size-12 shrink-0 rounded-md bg-photo-surface object-contain sm:size-14"
              />
            ) : item.imageUri === null ? (
              <span
                className="grid size-12 shrink-0 place-items-center rounded-md bg-photo-surface text-muted sm:size-14"
                aria-hidden="true"
              >
                <Package size={20} />
              </span>
            ) : null}
            <div className="min-w-0 break-anywhere">
              <p className="font-medium">{item.productName}</p>
              <p className="text-sm text-muted">{item.categoryName}</p>
            </div>
          </div>
          <span
            className={cn(
              "text-sm",
              columnDivider
                ? "flex items-center justify-end border-s border-outline py-3 ps-3 text-right tabular-nums"
                : "whitespace-nowrap",
            )}
          >
            {item.quantity} × {formatPrice(item.unitPrice)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function OrderAddress({ order }) {
  return (
    <div className="break-words">
      <div>
        {order.recipientName} · {order.recipientPhone}
      </div>
      <div className="whitespace-pre-wrap text-muted">
        {order.shippingAddress}
      </div>
    </div>
  );
}

export function OrderDetails({ order }) {
  return (
    <div className="mt-4 grid gap-4">
      <section>
        <h3 className="font-semibold">Produk</h3>
        <OrderItems items={order.items} />
      </section>
      <section>
        <h3 className="font-semibold">Alamat pengiriman</h3>
        <OrderAddress order={order} />
      </section>
    </div>
  );
}
