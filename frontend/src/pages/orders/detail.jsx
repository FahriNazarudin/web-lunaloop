import { ArrowLeft, Clock3 } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router";
import Modal from "../../components/common/modal";
import Status from "../../components/common/status";
import RequireSession from "../../components/layout/require-session";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Separator } from "../../components/ui/separator";
import { getOrderDetail, leaveOrderDetail } from "../../store/order";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";
import {
  orderDate,
  OrderAddress,
  OrderItems,
  OrderStatus,
} from "./order-summary";

export function OrderDetailView({ id, onDismiss }) {
  const [revision, setRevision] = useState(0);
  const viewId = useId();
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.auth.session.user?.id);
  const { orderDetail } = useSelector((state) => state.order);
  const key = JSON.stringify([viewId, userId, id, revision]);
  const {
    data: order,
    error,
    loading = false,
  } = orderDetail.key === key ? orderDetail : { loading: true };

  useEffect(() => {
    dispatch(getOrderDetail({ key, id }));
    return () => dispatch(leaveOrderDetail());
  }, [dispatch, key, id]);

  function checkStatus() {
    setRevision((current) => current + 1);
  }

  const pendingPayment = order?.paymentStatus === "pending";
  const metadata = order ? (
    <>
      <time dateTime={order.createdAt}>
        {orderDate.format(new Date(order.createdAt))}
      </time>
      {/* <span aria-hidden="true"> · </span> */}
      {/* <span>{order.id}</span> */}
    </>
  ) : null;

  const content = (
    <>
      {error ? <Status tone="error">{error}</Status> : null}
      {order ? (
        <Card className="rounded-panel bg-paper pt-0 shadow-none">
          <CardHeader className="px-4 py-4 tablet:px-8 tablet:pt-8">
            <CardTitle>Rincian produk</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 px-4 tablet:px-8 tablet:pb-8">
            <OrderStatus order={order} compact highlighted />
            <Separator />
            <OrderItems items={order.items} />
            <Separator />
            <dl className="flex flex-wrap items-baseline justify-between gap-2">
              <dt className="font-semibold">Total pembayaran</dt>
              <dd className="text-xl font-semibold text-primary">
                {formatPrice(order.total)}
              </dd>
            </dl>
            <Separator />
            <section className="grid gap-1 text-sm">
              <h3 className="font-semibold">Alamat pengiriman</h3>
              <OrderAddress order={order} />
            </section>
            {onDismiss && order.redirectUrl && !loading && (
              <Button
                asChild
                className="min-h-12 w-fit justify-self-center rounded-full"
              >
                <a href={order.redirectUrl}>Lanjutkan pembayaran</a>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : loading ? (
        <Status>Memuat pesanan…</Status>
      ) : error ? (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={checkStatus}
        >
          Coba lagi
        </Button>
      ) : null}
    </>
  );

  if (onDismiss) {
    return (
      <Modal
        title="Detail pesanan"
        description={metadata}
        className="shop-theme max-w-[45rem] rounded-panel tablet:p-8"
        onDismiss={onDismiss}
      >
        {content}
      </Modal>
    );
  }

  return (
    <section
      className="shop-container shop-page !max-w-[48rem]"
      aria-labelledby="order-heading"
    >
      <header className="mb-6 grid gap-4 rounded-panel border border-outline bg-tinted-surface p-6 tablet:mb-8 tablet:p-8">
        {pendingPayment && (
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Clock3 size={18} aria-hidden="true" /> Pembayaran tertunda
          </p>
        )}
        <h1 id="order-heading" className="shop-heading">
          {pendingPayment ? "Menunggu pembayaran" : "Detail pesanan"}
        </h1>
        {pendingPayment ? (
          <p className="text-sm text-muted">
            Selesaikan pembayaran Midtrans sebelum batas waktu berakhir agar
            pesanan segera kami proses.
          </p>
        ) : (
          metadata && <p className="text-sm text-muted">{metadata}</p>
        )}
        <div className="grid justify-items-center gap-2">
          {order?.redirectUrl && !loading && (
            <Button asChild className="min-h-12 rounded-full">
              <a href={order.redirectUrl}>Lanjutkan pembayaran</a>
            </Button>
          )}
          <Button
            asChild
            variant="outline"
            className="min-h-12 rounded-full border-primary text-primary"
          >
            <Link to={routes.order.index}>
              <ArrowLeft size={16} aria-hidden="true" /> Pesanan saya
            </Link>
          </Button>
        </div>
      </header>
      {content}
    </section>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  return (
    <RequireSession>
      <OrderDetailView id={id} key={id} />
    </RequireSession>
  );
}
