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
    <Card className="overflow-hidden rounded-2xl bg-paper pt-0">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-outline bg-surface py-4">
        <CardTitle>
          <time dateTime={order.createdAt}>
            {orderDate.format(new Date(order.createdAt))}
          </time>
        </CardTitle>
        <OrderStatus order={order} compact />
      </CardHeader>
      <CardContent className="grid gap-3 pt-1">
        <OrderItems items={order.items ?? []} />
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-t border-outline pt-4">
          <dl>
            <dt className="text-sm text-muted">Total pesanan</dt>
            <dd className="font-semibold">{formatPrice(order.total)}</dd>
          </dl>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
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
    <div className="shop-theme mx-auto w-full max-w-5xl px-4 py-7 sm:px-6 lg:py-12">
      <header className="mb-6 rounded-3xl bg-tinted-surface px-6 py-7 sm:px-8">
        <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
          Pesanan saya
        </h1>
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
