import { ArrowLeft } from "lucide-react";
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
        <div className="grid items-start gap-4 tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] tablet:gap-6">
          <Card className="bg-paper pt-0">
            <CardHeader className="border-b border-outline py-4">
              <CardTitle>Produk yang dipesan</CardTitle>
            </CardHeader>
            <CardContent className="pt-1">
              <OrderItems items={order.items} columnDivider />
            </CardContent>
          </Card>
          <Card className="bg-paper pt-0" aria-busy={loading}>
            <CardHeader className="border-b border-outline py-4">
              <CardTitle>Ringkasan pesanan</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 pt-4">
              <OrderStatus order={order} compact />
              <Separator />
              <section className="grid gap-1 text-sm">
                <h3 className="font-semibold">Alamat pengiriman</h3>
                <OrderAddress order={order} />
              </section>
              <Separator />
              <dl className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <dt className="font-medium">Total pesanan</dt>
                <dd className="text-lg font-semibold">
                  {formatPrice(order.total)}
                </dd>
              </dl>
              {order.redirectUrl && !loading ? (
                <Button asChild className="min-h-11 w-full">
                  <a href={order.redirectUrl}>Lanjutkan pembayaran</a>
                </Button>
              ) : null}
              {/* <Button
                type="button"
                variant="outline"
                className="min-h-11 w-full"
                disabled={loading}
                onClick={checkStatus}
              >
                {loading
                  ? "Memeriksa pembayaran…"
                  : "Periksa status pembayaran"}
              </Button> */}
            </CardContent>
          </Card>
        </div>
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
        className="shop-theme max-w-5xl"
        onDismiss={onDismiss}
      >
        {content}
      </Modal>
    );
  }

  return (
    <section
      className="px-6 shop-theme max-w-6xl pb-12 pt-6 tablet:pb-16 tablet:pt-8 lg:pb-20"
      aria-labelledby="order-heading"
    >
      <header className="mb-6 grid gap-2 tablet:mb-8">
        <Link
          className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
          to={routes.order.index}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Pesanan saya
        </Link>
        <h1 id="order-heading" className="text-4xl font-medium tablet:text-5xl">
          Detail pesanan
        </h1>
        {metadata ? (
          <p className="break-anywhere text-sm text-muted">{metadata}</p>
        ) : null}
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
