import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import orderAPI from "../../api-backend/order-backend";
import RequireSession from "../../components/layout/require-session";
import { formatPrice } from "../../utils/format-idr";
import { orderDetailPath, routes } from "../../utils/routes";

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
const orderDate = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

function OrderStatus({ order }) {
  return (
    <dl className="my-3 flex flex-wrap gap-x-8 gap-y-2">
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

function OrderDetails({ order }) {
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

function OrderList({ admin = false }) {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [rowSaving, setRowSaving] = useState("");
  const button = admin ? "admin-button" : "button button-outline";

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    orderAPI
      .list(admin, page, signal)
      .then((result) => {
        if (!signal.aborted) setData(result);
      })
      .catch((failure) => {
        if (!signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [admin, page, revision]);

  function reload(nextPage = page) {
    setData(null);
    setError("");
    setPage(nextPage);
    setRevision((current) => current + 1);
  }

  async function moveShipping(id, status) {
    setError("");
    setRowSaving(id);
    try {
      await orderAPI.updateShipping(id, status);
      reload();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setRowSaving("");
    }
  }

  return (
    <section className={admin ? undefined : "shell content-page"}>
      <div className={admin ? "admin-page-heading" : "section-heading"}>
        <h1>{admin ? "Pesanan" : "Pesanan saya"}</h1>
        <button
          type="button"
          className={button}
          disabled={Boolean(rowSaving)}
          onClick={() => reload()}
        >
          Muat ulang
        </button>
      </div>
      {error ? (
        <p className="message message-error" role="alert">
          {error}
        </p>
      ) : null}
      {data ? (
        <>
          {data.orders.length ? (
            <ul className="grid list-none gap-4 p-0">
              {data.orders.map((order) => (
                <li className="panel break-words" key={order.id}>
                  <h2 className="text-2xl">
                    {admin ? (
                      "Pesanan"
                    ) : (
                      <Link to={orderDetailPath(order.id)}>Lihat pesanan</Link>
                    )}
                  </h2>
                  <div className="text-sm text-muted">{order.id}</div>
                  <div>
                    {orderDate.format(new Date(order.createdAt))} ·{" "}
                    {formatPrice(order.total)}
                  </div>
                  <OrderStatus order={order} />
                  {admin ? (
                    <>
                      <details>
                        <summary className="cursor-pointer">
                          Rincian pesanan
                        </summary>
                        <OrderDetails order={order} />
                      </details>
                      {order.shippingStatus === "processing" &&
                      order.paymentStatus === "paid" ? (
                        <button
                          type="button"
                          className="admin-button mt-4"
                          disabled={Boolean(rowSaving)}
                          onClick={() => moveShipping(order.id, "shipped")}
                        >
                          {rowSaving === order.id
                            ? "Menyimpan…"
                            : "Tandai dikirim"}
                        </button>
                      ) : null}
                      {order.shippingStatus === "shipped" ? (
                        <button
                          type="button"
                          className="admin-button mt-4"
                          disabled={Boolean(rowSaving)}
                          onClick={() => moveShipping(order.id, "delivered")}
                        >
                          {rowSaving === order.id
                            ? "Menyimpan…"
                            : "Tandai sampai di lokasi"}
                        </button>
                      ) : null}
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">Belum ada pesanan.</p>
          )}
          {page > 1 || data.hasMore ? (
            <nav
              className="mt-5 flex flex-wrap gap-3"
              aria-label="Halaman pesanan"
            >
              <button
                type="button"
                className={button}
                disabled={page === 1 || Boolean(rowSaving)}
                onClick={() => reload(page - 1)}
              >
                Sebelumnya
              </button>
              <button
                type="button"
                className={button}
                disabled={!data.hasMore || Boolean(rowSaving)}
                onClick={() => reload(page + 1)}
              >
                Berikutnya
              </button>
            </nav>
          ) : null}
        </>
      ) : !error ? (
        <p role="status">Memuat pesanan…</p>
      ) : null}
    </section>
  );
}

function Detail({ id }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const result = await orderAPI.get(id, signal);
        if (signal.aborted) return;
        setOrder(result);
        const fresh = await orderAPI.refresh(id, signal);
        if (!signal.aborted) setOrder(fresh);
      } catch (failure) {
        if (!signal.aborted) setError(failure.message);
      } finally {
        if (!signal.aborted) setChecking(false);
      }
    }
    load();
    return () => controller.abort();
  }, [id, revision]);

  return (
    <section className="shell content-page">
      <div className="section-heading">
        <h1>Detail pesanan</h1>
        <Link className="button button-outline" to={routes.order.index}>
          Pesanan saya
        </Link>
      </div>
      {error ? (
        <p className="message message-error" role="alert">
          {error}
        </p>
      ) : null}
      {order ? (
        <article className="panel narrow">
          <div className="break-all text-sm text-muted">{order.id}</div>
          <div>
            {orderDate.format(new Date(order.createdAt))} ·{" "}
            {formatPrice(order.total)}
          </div>
          <OrderStatus order={order} />
          <OrderDetails order={order} />
          {order.redirectUrl && !checking ? (
            <a className="button mt-4" href={order.redirectUrl}>
              Lanjutkan pembayaran
            </a>
          ) : null}
        </article>
      ) : checking ? (
        <p role="status">Memuat pesanan…</p>
      ) : null}
      <button
        type="button"
        className="button button-outline mt-4"
        disabled={checking}
        onClick={() => {
          setError("");
          setChecking(true);
          setRevision((current) => current + 1);
        }}
      >
        {checking ? "Memeriksa pembayaran…" : "Periksa status terbaru"}
      </button>
    </section>
  );
}

export default function OrdersPage() {
  return (
    <RequireSession>
      <OrderList />
    </RequireSession>
  );
}

export function AdminOrders() {
  return <OrderList admin />;
}

export function OrderDetail() {
  const { id } = useParams();
  return (
    <RequireSession>
      <Detail id={id} key={id} />
    </RequireSession>
  );
}
