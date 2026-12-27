import { useTranslation } from "react-i18next";
import { formatAddress } from "../../utils/format-address";
import { Copy, FileDown, Mail, Phone, ReceiptText } from "lucide-react";
import toast from "react-hot-toast";
import {
  productionDays,
  productionEnd,
  arrivalEstimate,
  formatEstimate,
} from "./preorder";
import { useEffect } from "react";
import { useLocation } from "react-router";
import { Card, CardTitle } from "../../components/ui/card";
import { formatPrice } from "../../utils/format-idr";
import {
  useOrderFormat,
  OrderImage,
  PackingGuide,
  orderLabel,
  orderAction,
  orderBadge,
} from "./order-summary";

export const receiptPrint =
  "print:!p-0 print:text-black print:[--muted:#333] print:[--line:#bbb] print:[--surface:white] print:[&_button]:hidden print:[&_li]:break-inside-avoid print:[&_dl]:break-inside-avoid print:[&_li]:py-[0.4rem] print:[&_dl>div]:py-[0.4rem] print:[&_dd]:text-[10pt] print:[&_li]:text-[10pt] print:[&_address]:text-[10pt]";

export default function OrderReceipt({
  order,
  email,
  loading,
  admin = false,
  children,
}) {
  const { t } = useTranslation();
  const { shippingLabels } = useOrderFormat();
  return (
    <>
      <div className="mb-4 hidden items-baseline justify-between print:flex">
        <strong className="text-xl">LunaLoop</strong>
        {order.paymentStatus === "paid" && (
          <span>
            {t("orders.printStatus")} {shippingLabels[order.shippingStatus]}
          </span>
        )}
      </div>
      <OrderHeader order={order} email={email} admin={admin} />
      <div
        className={
          admin
            ? "mt-8 grid items-start gap-8 print:!mt-4 print:block xl:grid-cols-[minmax(0,1.44fr)_minmax(0,1fr)] 2xl:gap-14"
            : "mt-8 grid items-start gap-8 print:!mt-4 print:block lg:mt-12 lg:grid-cols-[minmax(0,1.44fr)_minmax(0,1fr)] xl:gap-14"
        }
      >
        <OrderSummary
          order={order}
          email={email}
          loading={loading}
          admin={admin}
        />
        <Progress order={order} admin={admin}>
          {children}
        </Progress>
      </div>
    </>
  );
}

async function copyNumber(id, t) {
  try {
    await navigator.clipboard.writeText(id);
    toast.success(t("orders.copied"));
  } catch {
    toast.error(t("orders.copyFailed"));
  }
}

function OrderHeader({ order, email, admin }) {
  const { t } = useTranslation();
  const { orderDate, paymentLabels, shippingLabels } = useOrderFormat();
  const fields = [
    [
      t("orders.orderNo"),
      <span className="flex items-center gap-2" title={order.id}>
        #{order.id.slice(0, 8)}
        <button
          type="button"
          aria-label={t("orders.copy")}
          onClick={() => copyNumber(order.id, t)}
          className="-my-2 grid size-9 place-items-center text-muted hover:text-primary"
        >
          <Copy size={16} />
        </button>
      </span>,
    ],
    [t("common.date"), orderDate.format(new Date(order.createdAt))],
    [t("common.total"), formatPrice(order.total)],
    [t("common.payment"), paymentLabels[order.paymentStatus]],
    admin
      ? [
          t("common.shipping"),
          <a
            className="underline decoration-control-line underline-offset-4 hover:text-primary"
            href="#pengiriman"
          >
            {shippingLabels[order.shippingStatus] ?? t("orders.notProcessed")}
          </a>,
        ]
      : [t("common.email"), email],
  ];
  return (
    <dl
      className={`grid grid-cols-2 print:!grid-cols-4 print:rounded-none print:bg-white print:[&>:last-child]:hidden gap-px overflow-hidden rounded-3xl border border-outline bg-outline ${admin ? "xl:grid-cols-5" : "lg:grid-cols-[1fr_1fr_1fr_1fr_1.25fr]"}`}
    >
      {fields.map(([label, value]) => (
        <div
          key={label}
          className={`min-w-0 bg-paper p-4 last:col-span-2 xl:p-5 ${admin ? "xl:last:col-span-1" : "lg:last:col-span-1"}`}
        >
          <dt className={orderLabel}>{label}</dt>
          <dd className="mt-2 [overflow-wrap:anywhere] text-sm font-semibold sm:text-base">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function paymentMethod(order, loading, t) {
  const methods = {
    qris: "QRIS",
    gopay: "GoPay",
    shopeepay: "ShopeePay",
    credit_card: t("orders.methods.credit_card"),
    bank_transfer: t("orders.methods.bank_transfer"),
    echannel: "Mandiri Bill Payment",
    cstore: t("orders.methods.cstore"),
    bca_klikpay: "BCA KlikPay",
    bca_klikbca: "KlikBCA",
    bri_epay: "BRImo",
    akulaku: "Akulaku",
    kredivo: "Kredivo",
  };

  if (loading) return t("orders.checking");
  const type = order.paymentMethod;
  if (type) return methods[type] ?? type.replaceAll("_", " ");
  return order.paymentStatus === "pending"
    ? t("orders.notSelected")
    : t("common.unavailable");
}

function OrderSummary({ order, email, loading, admin }) {
  const { t, i18n } = useTranslation();
  const quote = order.shippingQuote;
  const address = formatAddress(order.shippingAddress, t, i18n.language);
  const lines = [order.recipientName, ...address.split(/\r?\n/)];
  const city = lines.findIndex((line) =>
    line.startsWith(t("address.city") + ":"),
  );
  const split = city > 0 ? city : Math.ceil(lines.length / 2);
  return (
    <section>
      {admin ? (
        <h2 className="mb-3 text-base font-semibold">{t("orders.items")}</h2>
      ) : (
        <h1 className="mb-3 text-2xl font-bold tracking-tight tablet:text-[1.7rem]">
          {t("orders.details")}
        </h1>
      )}
      <ul
        aria-label={t("orders.items")}
        className="divide-y divide-outline border-b border-outline"
      >
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-4">
            <div className="relative shrink-0 print:hidden">
              <OrderImage
                item={item}
                className="size-14 rounded-2xl sm:size-16"
              />
              <span className="absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1 text-xs font-semibold text-on-primary ring-2 ring-paper">
                <span className="sr-only">{t("common.quantity")} </span>
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1 [overflow-wrap:anywhere] text-sm sm:text-base">
              <p className="font-semibold">{item.productName}</p>
              <p className="mt-1 text-sm text-muted">{item.categoryName}</p>
              <p
                className={
                  admin ? "mt-1 text-sm text-muted" : "hidden print:block"
                }
              >
                {item.quantity} × {formatPrice(item.unitPrice)}
              </p>
            </div>
            <span className="text-right text-sm font-semibold tabular-nums sm:text-base">
              {formatPrice(item.quantity * item.unitPrice)}
            </span>
          </li>
        ))}
      </ul>
      <dl className="divide-y divide-outline text-sm text-muted sm:text-base [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-4 [&>div]:py-4 [&_dd]:text-right [&_dd]:font-semibold [&_dd]:text-ink">
        {quote && (
          <>
            <div>
              <dt>{t("common.subtotal")}</dt>
              <dd>{formatPrice(order.total - quote.cost)}</dd>
            </div>
            <div>
              <dt>{t("orders.shippingFee")}</dt>
              <dd>{formatPrice(quote.cost)}</dd>
            </div>
          </>
        )}
        {(!admin || order.paymentMethod) && (
          <div>
            <dt>{t("orders.method")}</dt>
            <dd>{paymentMethod(order, loading, t)}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold text-ink">{t("common.total")}</dt>
          <dd className="text-2xl font-bold">{formatPrice(order.total)}</dd>
        </div>
      </dl>
      <Card className="mt-4 break-inside-avoid [overflow-wrap:anywhere] rounded-3xl border-outline bg-surface p-5 shadow-none ">
        <CardTitle className="mb-4 flex items-center gap-2.5 text-lg tracking-tight">
          <ReceiptText
            className="text-primary"
            size={19}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {t("common.address")}
        </CardTitle>
        <address className="text-base not-italic leading-relaxed text-muted">
          <div
            className={`grid gap-x-3 whitespace-pre-line text-sm leading-relaxed sm:gap-x-6 sm:text-base ${admin ? "mobile:grid-cols-2" : "grid-cols-2"}`}
          >
            <p>{lines.slice(0, split).join("\n")}</p>
            <p>{lines.slice(split).join("\n")}</p>
          </div>
          <div className="mt-2 grid justify-items-start ">
            <a
              className="flex items-center gap-2.5 hover:text-primary hover:underline"
              href={`tel:${order.recipientPhone.replace(/[^+0-9]/g, "")}`}
            >
              <Phone
                className="shrink-0"
                size={15}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {order.recipientPhone}
            </a>
            {email && (
              <a
                className="flex min-w-0 items-center gap-2.5 hover:text-primary hover:underline"
                href={`mailto:${email}`}
              >
                <Mail
                  className="shrink-0"
                  size={15}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {email}
              </a>
            )}
          </div>
        </address>
      </Card>
      {admin && quote && <PackingGuide quote={quote} />}
    </section>
  );
}

function Progress({ order, admin, children }) {
  const { t, i18n } = useTranslation();
  const { orderDate, paymentLabels } = useOrderFormat();
  const stamp = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  });

  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#pengiriman") document.getElementById("pengiriman")?.focus();
  }, [hash]);
  const { paymentStatus, shippingStatus, shippingQuote } = order;
  const paid = paymentStatus === "paid";
  const dispatched =
    shippingStatus === "shipped" || shippingStatus === "delivered";
  const estimate = arrivalEstimate(shippingQuote?.estimate, order.paidAt);
  const active = paid
    ? ({ processing: 1, shipped: 3, delivered: 4 }[shippingStatus] ?? 1)
    : 0;
  const pending = paymentStatus === "pending";
  const paymentNote = admin
    ? pending
      ? t("orders.waiting")
      : null
    : pending
      ? t("orders.payFirst")
      : t("orders.paymentHelp");
  const steps = [
    [
      paid ? t("orders.received") : paymentLabels[paymentStatus],
      paid ? t("orders.confirmed") : paymentNote,
    ],
    [
      t("orders.production"),
      dispatched
        ? t("orders.made")
        : t("orders.making", { days: productionDays }),
    ],
    [t("orders.packing"), t("orders.inspection")],
    [
      t("orders.transit"),
      shippingQuote?.service
        ? [
            t("orders.courier", { service: shippingQuote.service }),
            shippingQuote.estimate &&
              t("orders.courierTime", {
                estimate: formatEstimate(
                  shippingQuote.estimate,
                  t,
                ).toLowerCase(),
              }),
          ]
            .filter(Boolean)
            .join(" ")
        : t("orders.handover"),
    ],
    [
      t("orders.arrived"),
      t("orders.recipientName", { name: order.recipientName }),
    ],
  ];
  const ongoing = paid || pending;
  return (
    <aside
      id="pengiriman"
      tabIndex={-1}
      className="print:hidden scroll-mt-24 rounded-3xl border border-outline bg-surface p-5 outline-none tablet:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight">
          {t("orders.status")}
        </h2>
        {ongoing && !dispatched && (
          <span className={orderBadge("shipped")}>
            {estimate
              ? t("orders.arrival", { estimate: formatEstimate(estimate, t) })
              : t("orders.leadTime", { days: productionDays })}
          </span>
        )}
      </div>
      <ol className="my-7">
        {steps
          .slice(0, ongoing ? steps.length : 1)
          .map(([label, description], i) => (
            <li
              key={label}
              aria-current={i === active ? "step" : undefined}
              className="relative pb-7 pl-8 last:pb-0"
            >
              {ongoing && i < steps.length - 1 && (
                <span
                  className={`absolute bottom-0 left-[6px] top-5 w-0.5 ${i < active ? "bg-primary" : "bg-outline"}`}
                />
              )}
              <span
                className={`absolute left-0 top-1 size-3.5 rounded-full border-2 bg-paper ring-4 ${i < active || (paid && i === active && shippingStatus === "delivered") ? "border-primary !bg-primary ring-surface" : i === active ? "border-control-line ring-outline" : "border-outline ring-surface"}`}
              />
              {i === 0 && (
                <p className="mb-1 text-sm font-semibold text-primary">
                  {!paid && t("orders.placed")}{" "}
                  {stamp.format(
                    new Date((paid && order.paidAt) || order.createdAt),
                  )}{" "}
                  WIB
                </p>
              )}
              {i === 1 && paid && order.paidAt && !dispatched && (
                <p className="mb-1 text-sm font-semibold text-primary">
                  {t("orders.finish")}{" "}
                  {orderDate.format(productionEnd(order.paidAt))}
                </p>
              )}
              <p className={`font-semibold ${i > active ? "text-muted" : ""}`}>
                {label}
              </p>
              {description && (
                <p className="mt-1 [overflow-wrap:anywhere] text-sm leading-relaxed text-muted">
                  {description}
                </p>
              )}
            </li>
          ))}
      </ol>
      <div className="flex flex-wrap gap-2 border-t border-outline pt-5">
        {children}
        <button className={orderAction} onClick={() => window.print()}>
          <FileDown size={16} /> {t("orders.print")}
        </button>
      </div>
    </aside>
  );
}
