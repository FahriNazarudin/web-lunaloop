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
  waiting: "border-warning-surface bg-warning-surface text-warning-text",
  complete: "border-success-surface bg-success-surface text-success-text",
  moving: "border-outline bg-tinted-surface text-primary",
  failed: "border-error-surface bg-error-surface text-error-text",
  neutral: "border-outline bg-surface text-muted",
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

export function OrderImage({ item, className }) {
  const style = cn("shrink-0 bg-photo-surface object-contain", className);
  return item.imageUri ? (
    <img src={item.imageUri} alt="" loading="lazy" className={style} />
  ) : (
    <span
      className={cn(style, "grid place-items-center text-muted")}
      aria-hidden="true"
    >
      <Package size={20} />
    </span>
  );
}

export function OrderProduct({ item, children }) {
  return (
    <>
      {item.imageUri !== undefined && (
        <OrderImage item={item} className="size-12 rounded-md sm:size-14" />
      )}
      <div className="min-w-0 break-anywhere">
        <p className="font-medium">{item.productName}</p>
        <p className="text-sm text-muted">{item.categoryName}</p>
        {children}
      </div>
    </>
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
            <OrderProduct item={item} />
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

function PackingGuide({ quote }) {
  const country = new Intl.DisplayNames(["id"], { type: "region" }).of(
    quote.country,
  );
  return (
    <section className="grid gap-2 border-t border-outline pt-4 text-sm">
      <h3 className="font-semibold">Panduan packing</h3>
      <p>
        {country}
        {quote.postalCode && " · " + quote.postalCode} · {quote.service}
      </p>
      <p>
        {quote.quantity} cover ({quote.quantity * 300} g) · {quote.count} dus
      </p>
      <ul className="grid gap-2">
        {quote.plan.map((box) => (
          <li
            key={box.id + "-" + box.covers}
            className="rounded-control bg-subtle p-3"
          >
            <p className="font-medium">
              {box.count} × Dus {box.id} · {box.dimensions.join(" × ")} cm
            </p>
            <p>
              Masukkan {box.covers} cover per dus. Tarif{" "}
              {formatPrice(box.price)} per dus.
            </p>
          </li>
        ))}
      </ul>
      <p className="font-semibold">Total ongkir {formatPrice(quote.cost)}</p>
    </section>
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
      {order.shippingQuote && <PackingGuide quote={order.shippingQuote} />}
    </div>
  );
}
