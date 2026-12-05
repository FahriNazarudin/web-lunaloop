import { statusClasses } from "../../components/common/status";
import StoreButton from "../../components/common/button";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import Status from "../../components/common/status";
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
  const OrderButton = admin ? Button : StoreButton;
  const OrderCard = admin ? Card : "div";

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
    <section
      className={
        admin
          ? undefined
          : "page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16"
      }
    >
      <div
        className={
          admin
            ? "admin-heading mb-6 flex flex-wrap items-center justify-between gap-4  pb-4"
            : "mb-5 tablet:mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4"
        }
      >
        <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
          {admin ? "Pesanan" : "Pesanan saya"}
        </h1>
        <OrderButton
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={Boolean(rowSaving)}
          onClick={() => reload()}
        >
          Muat ulang
        </OrderButton>
      </div>
      {error ? (
        <p className={statusClasses("error")} role="alert">
          {error}
        </p>
      ) : null}
      {data ? (
        <>
          {data.orders.length ? (
            <ul className="grid list-none gap-4 p-0" role="list">
              {data.orders.map((order) => (
                <li key={order.id}>
                  <OrderCard
                    className={`${admin ? "p-4 tablet:p-6" : "rounded-panel border border-outline bg-surface p-5 tablet:p-8"} grid items-start gap-x-6 gap-y-3 break-anywhere tablet:grid-cols-2`}
                  >
                    <div>
                      <h2 className="mb-2 text-2xl">
                        {admin ? (
                          orderDate.format(new Date(order.createdAt))
                        ) : (
                          <Link
                            className="font-semibold underline underline-offset-4"
                            to={orderDetailPath(order.id)}
                          >
                            {orderDate.format(new Date(order.createdAt))}
                          </Link>
                        )}
                      </h2>
                      <div className="text-sm text-muted">{order.id}</div>
                      <div>{formatPrice(order.total)}</div>
                    </div>
                    <OrderStatus order={order} compact />
                    {admin ? (
                      <div className="col-span-full border-t border-outline pt-3">
                        <details>
                          <summary className="min-h-11 w-fit cursor-pointer content-center">
                            Rincian pesanan
                          </summary>
                          <OrderDetails order={order} />
                        </details>
                        {order.shippingStatus === "processing" &&
                        order.paymentStatus === "paid" ? (
                          <Button
                            type="button"
                            variant="outline"
                            className="mt-4 min-h-11"
                            disabled={Boolean(rowSaving)}
                            onClick={() => moveShipping(order.id, "shipped")}
                          >
                            {rowSaving === order.id
                              ? "Menyimpan…"
                              : "Tandai dikirim"}
                          </Button>
                        ) : null}
                        {order.shippingStatus === "shipped" ? (
                          <Button
                            type="button"
                            variant="outline"
                            className="mt-4 min-h-11"
                            disabled={Boolean(rowSaving)}
                            onClick={() => moveShipping(order.id, "delivered")}
                          >
                            {rowSaving === order.id
                              ? "Menyimpan…"
                              : "Tandai sampai di lokasi"}
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </OrderCard>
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
              <OrderButton
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={page === 1 || Boolean(rowSaving)}
                onClick={() => reload(page - 1)}
              >
                Sebelumnya
              </OrderButton>
              <OrderButton
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={!data.hasMore || Boolean(rowSaving)}
                onClick={() => reload(page + 1)}
              >
                Berikutnya
              </OrderButton>
            </nav>
          ) : null}
        </>
      ) : !error ? (
        <Status>Memuat pesanan…</Status>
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
