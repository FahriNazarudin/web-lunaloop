import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import TableDetailLayout from "../../components/common/table-detail-layout";
import RequireSession from "../../components/layout/require-session";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { getOrders } from "../../store/order";
import { formatPrice } from "../../utils/format-idr";
import { OrderDetailView } from "./detail";
import { orderDate, OrderItems, OrderStatus } from "./order-summary";

function OrderListEntry({ order, onView }) {
  return (
    <Card className="overflow-hidden rounded-panel bg-paper pt-0 shadow-none">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-outline bg-paper px-4 py-4 tablet:px-6">
        <CardTitle>
          <time dateTime={order.createdAt}>
            {orderDate.format(new Date(order.createdAt))}
          </time>
        </CardTitle>
        <OrderStatus order={order} compact highlighted />
      </CardHeader>
      <CardContent className="grid gap-3 px-4 pb-4 pt-1 tablet:px-6">
        <OrderItems items={order.items ?? []} />
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-t border-outline pt-4">
          <dl>
            <dt className="text-sm text-muted">Total pesanan</dt>
            <dd className="font-semibold">{formatPrice(order.total)}</dd>
          </dl>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-full border-primary text-primary"
            aria-haspopup="dialog"
            onClick={onView}
          >
            Lihat detail
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function OrderList() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const viewId = useId();
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.auth.session.user?.id);
  const orderList = useSelector((state) => state.order.orderList);
  const key = JSON.stringify([viewId, userId, page, revision]);
  const { data, error } = orderList.key === key ? orderList : {};

  useEffect(() => {
    if (userId) dispatch(getOrders({ key, page, admin: false }));
  }, [dispatch, key, page, userId]);

  return (
    <div className="shop-container shop-page">
      <header className="mb-4 tablet:mb-8">
        <h1 className="shop-heading">Pesanan saya</h1>
        <p className="mt-1 hidden text-sm text-muted tablet:block">
          Lihat riwayat pembelian dan status pesananmu.
        </p>
      </header>
      <TableDetailLayout
        caption="Daftar pesanan"
        rows={data?.orders}
        view="card"
        showViewToggle={false}
        cardGridClassName="lg:grid-cols-1"
        renderCard={(order) => (
          <OrderListEntry
            order={order}
            onView={() => setSelectedId(order.id)}
          />
        )}
        loading={!data && !error}
        loadingText="Memuat pesanan…"
        error={error}
        onRetry={() => setRevision((current) => current + 1)}
        emptyText="Belum ada pesanan."
        pagination={{
          page,
          hasMore: data?.hasMore ?? false,
          onPageChange: setPage,
        }}
      />
      {selectedId ? (
        <OrderDetailView
          key={selectedId}
          id={selectedId}
          onDismiss={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <RequireSession>
      <OrderList />
    </RequireSession>
  );
}
