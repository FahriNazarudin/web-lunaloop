import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import RequireSession from "../../components/layout/require-session";
import { formatPrice } from "../../utils/format-idr";
import { orderDate, OrderDetails, OrderStatus } from "./order-summary";

import { orderDetailPath } from "../../utils/routes";
import { changeShipping, getOrders } from "../../store/order";

function OrderList({ admin = false }) {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const viewId = useId();
  const dispatch = useDispatch();
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const { orderList, shipping } = useSelector((state) => state.order);
  const userId = user?.id;
  const key = JSON.stringify([viewId, userId, admin, page, revision]);
  const { data, error: loadError } = orderList.key === key ? orderList : {};
  const error = loadError || (shipping.key === key && shipping.error);
  const rowSaving = shipping.key === key && shipping.id;
  const button = admin ? "admin-button" : "button button-outline";

  useEffect(() => {
    if (userId) dispatch(getOrders({ key, admin, page }));
  }, [dispatch, key, admin, page, userId]);

  function reload(nextPage = page) {
    setPage(nextPage);
    setRevision((current) => current + 1);
  }

  function moveShipping(id, status) {
    if (rowSaving) return;
    dispatch(changeShipping({ key, id, status, onSuccess: reload }));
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
