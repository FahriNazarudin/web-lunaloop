import { buttonClasses } from "../../components/common/button";
import { statusClasses } from "../../components/common/status";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router";
import Status from "../../components/common/status";
import RequireSession from "../../components/layout/require-session";
import { formatPrice } from "../../utils/format-idr";
import { orderDate, OrderDetails, OrderStatus } from "./order-summary";

import { routes } from "../../utils/routes";
import { getOrderDetail, leaveOrderDetail } from "../../store/order";

function Detail({ id }) {
  const [revision, setRevision] = useState(0);
  const viewId = useId();
  const dispatch = useDispatch();
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const { orderDetail } = useSelector((state) => state.order);
  const key = JSON.stringify([viewId, user?.id, id, revision]);
  const {
    data: order,
    error,
    loading = false,
  } = orderDetail.key === key ? orderDetail : { loading: true };

  useEffect(() => {
    dispatch(getOrderDetail({ key, id }));
    return () => dispatch(leaveOrderDetail());
  }, [dispatch, key, id]);

  const checking = loading;

  return (
    <section className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <div className="mb-5 tablet:mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
          Detail pesanan
        </h1>
        <Link className={buttonClasses("outline")} to={routes.order.index}>
          Pesanan saya
        </Link>
      </div>
      {error ? (
        <p className={statusClasses("error")} role="alert">
          {error}
        </p>
      ) : null}
      {order ? (
        <article className="rounded-panel border border-outline bg-surface p-5 tablet:p-8 max-w-3xl break-words">
          <div className="break-all text-sm text-muted">{order.id}</div>
          <div>
            {orderDate.format(new Date(order.createdAt))} ·{" "}
            {formatPrice(order.total)}
          </div>
          <OrderStatus order={order} />
          <OrderDetails order={order} />
          {order.redirectUrl && !checking ? (
            <a
              className={`${buttonClasses("primary")} mt-4`}
              href={order.redirectUrl}
            >
              Lanjutkan pembayaran
            </a>
          ) : null}
        </article>
      ) : checking ? (
        <Status>Memuat pesanan…</Status>
      ) : null}
      <button
        type="button"
        className={`${buttonClasses("outline")} mt-4`}
        disabled={checking}
        onClick={() => {
          setRevision((current) => current + 1);
        }}
      >
        {checking ? "Memeriksa pembayaran…" : "Periksa status terbaru"}
      </button>
    </section>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  return (
    <RequireSession>
      <Detail id={id} key={id} />
    </RequireSession>
  );
}
