import { formatPrice } from "../../utils/format-idr";

const paymentLabels = {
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

export function OrderDetails({ order }) {
  return (
    <div className="mt-4 grid gap-4">
      <div>
        <h3 className="font-semibold">Produk</h3>
        <ul className="divide-y">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap justify-between gap-x-3 py-2"
            >
              <span>
                {item.productName} · {item.categoryName}
              </span>
              <span>
                {item.quantity} × {formatPrice(item.unitPrice)}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="break-words">
        <h3 className="font-semibold">Alamat pengiriman</h3>
        <div>
          {order.recipientName} · {order.recipientPhone}
        </div>
        <div className="whitespace-pre-wrap">{order.shippingAddress}</div>
      </div>
    </div>
  );
}
