import { Copy, FileDown, Mail, Phone, ReceiptText } from "lucide-react";
import toast from "react-hot-toast";
import "./orders.css";
import { productionDays, productionEnd, arrivalEstimate } from "./preorder";
import { useEffect } from "react";
import { useLocation } from "react-router";
import { Card, CardTitle } from "../../components/ui/card";
import { formatPrice } from "../../utils/format-idr";
import {
  orderDate,
  OrderImage,
  PackingGuide,
  paymentLabels,
  shippingLabels,
} from "./order-summary";

export default function OrderReceipt({
  order,
  email,
  loading,
  admin = false,
  children,
}) {
  return (
    <>
      <div className="mb-4 hidden items-baseline justify-between print:flex">
        <strong className="text-xl">LunaLoop</strong>
        {order.paymentStatus === "paid" && (
          <span>Status pesanan: {shippingLabels[order.shippingStatus]}</span>
        )}
      </div>
      <OrderHeader order={order} email={email} admin={admin} />
      <div
        className={
          admin
            ? "mt-8 grid items-start gap-8 xl:grid-cols-[minmax(0,1.44fr)_minmax(0,1fr)] 2xl:gap-14"
            : "mt-8 grid items-start gap-8 lg:mt-12 lg:grid-cols-[minmax(0,1.44fr)_minmax(0,1fr)] xl:gap-14"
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

async function copyNumber(id) {
  try {
    await navigator.clipboard.writeText(id);
    toast.success("Nomor pesanan disalin");
  } catch {
    toast.error("Nomor pesanan gagal disalin");
  }
}

function OrderHeader({ order, email, admin }) {
  const fields = [
    [
      "No. pesanan",
      <span className="flex items-center gap-2" title={order.id}>
        #{order.id.slice(0, 8)}
        <button
          type="button"
          aria-label="Salin nomor pesanan"
          onClick={() => copyNumber(order.id)}
          className="-my-2 grid size-9 place-items-center text-muted hover:text-primary"
        >
          <Copy size={16} />
        </button>
      </span>,
    ],
    ["Tanggal", orderDate.format(new Date(order.createdAt))],
    ["Total", formatPrice(order.total)],
    ["Pembayaran", paymentLabels[order.paymentStatus]],
    admin
      ? [
          "Pengiriman",
          <a
            className="underline decoration-control-line underline-offset-4 hover:text-primary"
            href="#pengiriman"
          >
            {shippingLabels[order.shippingStatus] ?? "Belum diproses"}
          </a>,
        ]
      : ["Email", email],
  ];
  return (
    <dl
      className={`grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-outline bg-outline ${admin ? "xl:grid-cols-5" : "lg:grid-cols-[1fr_1fr_1fr_1fr_1.25fr]"}`}
    >
      {fields.map(([label, value]) => (
        <div
          key={label}
          className={`min-w-0 bg-paper p-4 last:col-span-2 xl:p-5 ${admin ? "xl:last:col-span-1" : "lg:last:col-span-1"}`}
        >
          <dt className="order-label">{label}</dt>
          <dd className="mt-2 break-anywhere text-sm font-semibold sm:text-base">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const methods = {
  qris: "QRIS",
  gopay: "GoPay",
  shopeepay: "ShopeePay",
  credit_card: "Kartu kredit/debit",
  bank_transfer: "Transfer bank",
  echannel: "Mandiri Bill Payment",
  cstore: "Gerai retail",
  bca_klikpay: "BCA KlikPay",
  bca_klikbca: "KlikBCA",
  bri_epay: "BRImo",
  akulaku: "Akulaku",
  kredivo: "Kredivo",
};

function paymentMethod(order, loading) {
  if (loading) return "Memeriksa…";
  const type = order.paymentMethod;
  if (type) return methods[type] ?? type.replaceAll("_", " ");
  return order.paymentStatus === "pending" ? "Belum dipilih" : "Tidak tersedia";
}

const regionNames = new Intl.DisplayNames(["id"], { type: "region" });

function OrderSummary({ order, email, loading, admin }) {
  const quote = order.shippingQuote;
  const address = order.shippingAddress.replace(
    /^Negara: *([a-z]{2}) *$/gim,
    (_, code) => `Negara: ${regionNames.of(code.toUpperCase())}`,
  );
  const lines = [order.recipientName, ...address.split(/\r?\n/)];
  const city = lines.findIndex((line) => line.startsWith("Kota/Kabupaten:"));
  const split = city > 0 ? city : Math.ceil(lines.length / 2);
  return (
    <section>
      {admin ? (
        <h2 className="mb-3 text-base font-semibold">Rincian produk</h2>
      ) : (
        <h1 className="mb-3 text-2xl font-bold tracking-tight tablet:text-[1.7rem]">
          Detail pesanan
        </h1>
      )}
      <ul
        aria-label="Rincian produk"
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
                <span className="sr-only">Jumlah </span>
                {item.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1 break-anywhere text-sm sm:text-base">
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
              <dt>Subtotal</dt>
              <dd>{formatPrice(order.total - quote.cost)}</dd>
            </div>
            <div>
              <dt>Ongkir</dt>
              <dd>{formatPrice(quote.cost)}</dd>
            </div>
          </>
        )}
        {(!admin || order.paymentMethod) && (
          <div>
            <dt>{admin ? "Metode pembayaran" : "Payment method"}</dt>
            <dd>{paymentMethod(order, loading)}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold text-ink">Total</dt>
          <dd className="text-2xl font-bold">{formatPrice(order.total)}</dd>
        </div>
      </dl>
      <Card className="mt-4 break-inside-avoid break-anywhere rounded-3xl border-outline bg-surface p-5 shadow-none ">
        <CardTitle className="mb-4 flex items-center gap-2.5 text-lg tracking-tight">
          <ReceiptText
            className="text-primary"
            size={19}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {admin ? "Alamat pengiriman" : "Shipping address"}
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

const stamp = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

function Progress({ order, admin, children }) {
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
      ? "Menunggu pembayaran dari pembeli."
      : null
    : pending
      ? "Selesaikan pembayaran agar pesanan bisa diproses."
      : "Hubungi kami jika ada pertanyaan tentang pembayaran ini.";
  const steps = [
    [
      paid ? "Pembayaran diterima" : paymentLabels[paymentStatus],
      paid ? "Pesanan sudah dikonfirmasi." : paymentNote,
    ],
    [
      "Produksi cover",
      dispatched
        ? "Cover selesai dibuat sesuai pesanan."
        : `Cover dibuat sesuai pesanan (pre-order). Waktu produksi sekitar ${productionDays} hari kerja (Senin–Jumat) setelah pembayaran diterima.`,
    ],
    [
      "Pemeriksaan dan pengemasan",
      "Cover diperiksa dan dikemas sebelum diserahkan ke kurir.",
    ],
    [
      "Dalam pengiriman",
      shippingQuote?.service
        ? `Pengiriman melalui ${shippingQuote.service}.${shippingQuote.estimate ? " Estimasi kurir " + shippingQuote.estimate.toLowerCase() + "." : ""}`
        : "Paket diserahkan ke kurir.",
    ],
    ["Pesanan sampai", `Penerima: ${order.recipientName}`],
  ];
  const ongoing = paid || pending;
  return (
    <aside
      id="pengiriman"
      tabIndex={-1}
      className="print:hidden scroll-mt-24 rounded-3xl border border-outline bg-surface p-5 outline-none tablet:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight">Status pesanan</h2>
        {ongoing && !dispatched && (
          <span className="order-badge order-estimate">
            {estimate
              ? `Est. tiba ${estimate} sejak pembayaran`
              : `Produksi ±${productionDays} hari kerja`}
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
                  {!paid && "Dipesan "}{" "}
                  {stamp.format(
                    new Date((paid && order.paidAt) || order.createdAt),
                  )}{" "}
                  WIB
                </p>
              )}
              {i === 1 && paid && order.paidAt && !dispatched && (
                <p className="mb-1 text-sm font-semibold text-primary">
                  Est. selesai {orderDate.format(productionEnd(order.paidAt))}
                </p>
              )}
              <p className={`font-semibold ${i > active ? "text-muted" : ""}`}>
                {label}
              </p>
              {description && (
                <p className="mt-1 break-anywhere text-sm leading-relaxed text-muted">
                  {description}
                </p>
              )}
            </li>
          ))}
      </ol>
      <div className="flex flex-wrap gap-2 border-t border-outline pt-5">
        {children}
        <button className="order-action" onClick={() => window.print()}>
          <FileDown size={16} /> Cetak / PDF
        </button>
      </div>
    </aside>
  );
}
