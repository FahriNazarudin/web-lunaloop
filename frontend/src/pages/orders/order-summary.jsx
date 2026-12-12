import { Package } from "lucide-react";
import { Badge } from "../../components/ui/badge";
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
export const shippingLabels = {
  processing: "Diproses",
  shipped: "Dikirim",
  delivered: "Sampai di lokasi",
};
const statusColors = {
  waiting: "border-amber-200 bg-amber-50 text-amber-900",
  complete: "border-emerald-200 bg-emerald-50 text-emerald-900",
  moving: "border-sky-200 bg-sky-50 text-sky-900",
  failed: "border-rose-200 bg-rose-50 text-rose-900",
  neutral: "border-outline bg-tinted-surface text-ink",
};
const paymentTones = {
  pending: "waiting",
  paid: "complete",
  denied: "failed",
  cancelled: "failed",
  expired: "failed",
  refunded: "neutral",
  partially_refunded: "neutral",
};
const shippingTones = {
  processing: "waiting",
  shipped: "moving",
  delivered: "complete",
};
export const orderDate = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

function OrderStatusField({ label, value, tone, highlighted }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={highlighted ? "mt-1" : "font-semibold"}>
        {highlighted ? (
          <Badge
            variant="secondary"
            className={cn(
              "max-w-full gap-1.5 rounded-full px-2.5 py-1 leading-snug",
              statusColors[tone ?? "neutral"],
            )}
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-current"
            />
            <span className="min-w-0 break-anywhere">{value}</span>
          </Badge>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export function OrderStatus({ order, compact = false, highlighted = false }) {
  return (
    <dl
      className={cn(
        highlighted
          ? "grid grid-cols-2 gap-x-4 gap-y-2"
          : "flex flex-wrap gap-x-8 gap-y-2",
        !compact && "my-3",
      )}
    >
      <OrderStatusField
        label="Pembayaran"
        value={paymentLabels[order.paymentStatus] ?? "Status belum tersedia"}
        tone={paymentTones[order.paymentStatus]}
        highlighted={highlighted}
      />
      <OrderStatusField
        label="Pengiriman"
        value={shippingLabels[order.shippingStatus] ?? "Belum diproses"}
        tone={shippingTones[order.shippingStatus]}
        highlighted={highlighted}
      />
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
