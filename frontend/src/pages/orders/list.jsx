import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import StoreButton from "../../components/common/button";
import Status, { statusClasses } from "../../components/common/status";
import RequireSession from "../../components/layout/require-session";
import { getOrders } from "../../store/order";
import { formatPrice } from "../../utils/format-idr";
import { orderDetailPath } from "../../utils/routes";
import { orderDate, OrderStatus } from "./order-summary";

function OrderList() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const viewId = useId();
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.auth.session.user?.id);
  const orderList = useSelector((state) => state.order.orderList);
  const key = JSON.stringify([viewId, userId, page, revision]);
  const { data, error: loadError } = orderList.key === key ? orderList : {};

  useEffect(() => {
    if (userId) dispatch(getOrders({ key, page, admin: false }));
  }, [dispatch, key, page, userId]);

  function reload() {
    setRevision((current) => current + 1);
  }

  return (
    <section className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <div className="mb-5 tablet:mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
          Pesanan saya
        </h1>
        <StoreButton
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={reload}
        >
          Muat ulang
        </StoreButton>
      </div>
      {loadError ? (
        <p className={statusClasses("error")} role="alert">
          {loadError}
        </p>
      ) : data ? (
        <>
          {data.orders.length ? (
            <ul className="grid list-none gap-4 p-0" role="list">
              {data.orders.map((order) => (
                <li key={order.id}>
                  <div className="grid items-start gap-x-6 gap-y-3 break-anywhere rounded-panel border border-outline bg-surface p-5 tablet:grid-cols-2 tablet:p-8">
                    <div>
                      <h2 className="mb-2 text-2xl">
                        <Link
                          className="font-semibold underline underline-offset-4"
                          to={orderDetailPath(order.id)}
                        >
                          {orderDate.format(new Date(order.createdAt))}
                        </Link>
                      </h2>
                      <div className="text-sm text-muted">{order.id}</div>
                      <div>{formatPrice(order.total)}</div>
                    </div>
                    <OrderStatus order={order} compact />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="grid justify-items-center gap-3 rounded-panel border border-outline bg-subtle px-5 py-10 text-center">
              Belum ada pesanan.
            </p>
          )}
          {page > 1 || data.hasMore ? (
            <nav
              className="mt-5 flex flex-wrap gap-3"
              aria-label="Halaman pesanan"
            >
              <StoreButton
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Sebelumnya
              </StoreButton>
              <StoreButton
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={!data.hasMore}
                onClick={() => setPage(page + 1)}
              >
                Berikutnya
              </StoreButton>
            </nav>
          ) : null}
        </>
      ) : (
        <Status>Memuat pesanan…</Status>
      )}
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
