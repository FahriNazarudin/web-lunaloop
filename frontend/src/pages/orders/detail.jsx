import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router";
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
