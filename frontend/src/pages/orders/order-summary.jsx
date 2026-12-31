import StorePhoto from "../../components/common/store-photo";
import { useTranslation } from "react-i18next";
import { formatAddress } from "../../utils/format-address";
import { Package } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { cn } from "../../lib/utils";
import { formatPrice } from "../../utils/format-idr";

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

export function orderBadge(status) {
  const tone = shippingTones[status] ?? paymentTones[status] ?? "neutral";
  return `rounded-full px-[0.65rem] py-[0.2rem] text-[0.8125rem] font-semibold ${statusColors[tone]}`;
}

export const orderLabel =
  "text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-muted";
const action =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] px-[1.125rem] py-2 text-[0.9375rem] font-semibold transition-colors duration-[180ms] ease-[ease]";
export const orderAction = `${action} border-current text-primary hover:bg-tinted-surface`;
export const primaryOrderAction = `${action} border-primary bg-primary text-on-primary hover:bg-primary-hover`;

export function useOrderFormat() {
  const { t, i18n } = useTranslation();
  const options = { dateStyle: "medium", timeZone: "Asia/Jakarta" };
  return {
    paymentLabels: t("orders.payment", { returnObjects: true }),
    shippingLabels: t("orders.shipping", { returnObjects: true }),
    orderDate: new Intl.DateTimeFormat(i18n.language, options),
  };
}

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
            <span className="min-w-0 [overflow-wrap:anywhere]">{value}</span>
          </Badge>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export function OrderStatus({ order, compact = false, highlighted = false }) {
  const { t } = useTranslation();
  const { paymentLabels, shippingLabels } = useOrderFormat();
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
        label={t("common.payment")}
        value={paymentLabels[order.paymentStatus] ?? t("orders.statusUnknown")}
        tone={paymentTones[order.paymentStatus]}
        highlighted={highlighted}
      />
      <OrderStatusField
        label={t("common.shipping")}
        value={shippingLabels[order.shippingStatus] ?? t("orders.notProcessed")}
        tone={shippingTones[order.shippingStatus]}
        highlighted={highlighted}
      />
    </dl>
  );
}

export function OrderImage({ item, className }) {
  const style = cn("shrink-0 bg-photo-surface object-contain", className);
  return item.imageUri ? (
    <StorePhoto src={item.imageUri} alt="" loading="lazy" className={style} />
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
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="font-medium">{item.productName}</p>
        <p className="text-sm text-muted">{item.categoryName}</p>
        {children}
      </div>
    </>
  );
}

export function OrderItems({ items, columnDivider = false }) {
  const { t } = useTranslation();
  return (
    <ul
      className={cn(
        "divide-y divide-outline",
        columnDivider && "grid grid-cols-[minmax(0,1fr)_auto]",
      )}
      aria-label={t("orders.products")}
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
  const { t, i18n } = useTranslation();
  return (
    <div className="break-words">
      <div>
        {order.recipientName} · {order.recipientPhone}
      </div>
      <div className="whitespace-pre-wrap text-muted">
        {formatAddress(order.shippingAddress, t, i18n.language)}
      </div>
    </div>
  );
}

export function PackingGuide({ quote }) {
  const { t, i18n } = useTranslation();
  const country = new Intl.DisplayNames([i18n.language], { type: "region" }).of(
    quote.country,
  );
  return (
    <section className="mt-6 grid gap-2 [overflow-wrap:anywhere] border-t border-outline pt-4 text-sm">
      <h2 className="text-base font-semibold">{t("orders.packingGuide")}</h2>
      <p>
        {country}
        {quote.postalCode && " · " + quote.postalCode} · {quote.service}
      </p>
      <p>
        {t("orders.covers", { count: quote.quantity })} ({quote.quantity * 300}{" "}
        g) · {t("orders.boxes", { count: quote.count })}
      </p>
      <ul className="grid gap-2">
        {quote.plan.map((box) => (
          <li
            key={box.id + "-" + box.covers}
            className="rounded-control bg-subtle p-3"
          >
            <p className="font-medium">
              {box.count} × {t("orders.box")} {box.id} ·{" "}
              {box.dimensions.join(" × ")} cm
            </p>
            <p>
              {t("orders.perBox", {
                count: box.covers,
                price: formatPrice(box.price),
              })}
            </p>
          </li>
        ))}
      </ul>
      <p className="font-semibold">
        {t("orders.shippingTotal")} {formatPrice(quote.cost)}
      </p>
    </section>
  );
}
