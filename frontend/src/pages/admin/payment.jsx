import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Modal from "../../components/common/modal";
import { statusClasses } from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { changeShipping, getOrders } from "../../store/order";
import { formatPrice } from "../../utils/format-idr";
import { orderDate, OrderDetails, OrderStatus } from "../orders/order-summary";

const orderColumns = [
  {
    key: "id",
    header: "Pesanan",
    rowHeader: true,
    render: (order) => (
      <>
        <span className="block">
          {orderDate.format(new Date(order.createdAt))}
        </span>
        <span className="block break-anywhere text-xs font-normal text-muted">
          {order.id}
        </span>
      </>
    ),
  },
  { key: "recipientName", header: "Penerima", cellClassName: "break-anywhere" },
  {
    key: "total",
    header: "Total",
    cellClassName: "whitespace-nowrap",
    render: (order) => formatPrice(order.total),
  },
  {
    key: "status",
    header: "Status",
    render: (order) => <OrderStatus order={order} compact />,
  },
];

function ShippingAction({ order, rowSaving, searchPending, onMoveShipping }) {
  const { id, paymentStatus, shippingStatus } = order;
  const canShip = shippingStatus === "processing" && paymentStatus === "paid";
  const canDeliver = shippingStatus === "shipped";
  if (!canShip && !canDeliver) return null;

  return (
    <Button
      type="button"
      variant="outline"
      className="mt-4 min-h-11"
      disabled={Boolean(rowSaving || searchPending)}
      onClick={() => onMoveShipping(id, canShip ? "shipped" : "delivered")}
    >
      {rowSaving === id
        ? "Menyimpan…"
        : canShip
          ? "Tandai dikirim"
          : "Tandai sampai di lokasi"}
    </Button>
  );
}

function AdminOrderCard({ order, ...shippingProps }) {
  return (
    <Card className="h-full pt-0">
      <CardHeader>
        <CardTitle>{orderDate.format(new Date(order.createdAt))}</CardTitle>
        <p className="break-anywhere text-xs text-muted">{order.id}</p>
      </CardHeader>
      <CardContent>
        <p className="mb-3 font-semibold">{formatPrice(order.total)}</p>
        <OrderStatus order={order} compact />
        <details className="mt-4 border-t border-outline pt-2">
          <summary className="min-h-11 w-fit cursor-pointer content-center">
            Rincian pesanan
          </summary>
          <OrderDetails order={order} />
        </details>
        <ShippingAction order={order} {...shippingProps} />
      </CardContent>
    </Card>
  );
}

export default function PaymentAdminPage() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [view, setView] = useState("card");
  const [search, setSearch] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const viewId = useId();
  const dispatch = useDispatch();
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const { orderList, shipping } = useSelector((state) => state.order);
  const userId = user?.id;
  const key = JSON.stringify([viewId, userId, page, keyword, revision]);
  const { data, error: loadError } = orderList.key === key ? orderList : {};
  const shippingError = shipping.key === key && shipping.error;
  const rowSaving = shipping.key === key && shipping.id;
  const nextKeyword = search.trim();
  const searchPending = nextKeyword !== keyword;

  useEffect(() => {
    if (!searchPending) return;
    const timeout = setTimeout(() => {
      setPage(1);
      setKeyword(nextKeyword);
    }, 350);
    return () => clearTimeout(timeout);
  }, [nextKeyword, searchPending]);

  useEffect(() => {
    if (userId) dispatch(getOrders({ key, admin: true, page, keyword }));
  }, [dispatch, key, page, keyword, userId]);

  function reload() {
    setRevision((current) => current + 1);
  }

  function moveShipping(id, status) {
    if (rowSaving || searchPending) return;
    dispatch(
      changeShipping({
        key,
        id,
        status,
        onSuccess: () => {
          setSelectedId(null);
          reload();
        },
      }),
    );
  }

  const selected = data?.orders.find(({ id }) => id === selectedId);
  const shippingProps = {
    rowSaving,
    searchPending,
    onMoveShipping: moveShipping,
  };
  const shippingAlert = shippingError ? (
    <p className={statusClasses("error")} role="alert">
      {shippingError}
    </p>
  ) : null;

  return (
    <>
      {!selected && shippingAlert}
      <TableDetailLayout
        caption="Daftar pesanan"
        propsLeft={
          <div className="admin-heading flex flex-wrap items-center gap-3">
            <h1>Pesanan</h1>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={Boolean(rowSaving)}
              onClick={reload}
            >
              Muat ulang
            </Button>
          </div>
        }
        searchProps={{
          value: search,
          onChange: setSearch,
          label: "Cari nama penerima atau ID lengkap pesanan",
          disabled: Boolean(rowSaving),
        }}
        columns={orderColumns}
        rows={data?.orders}
        showViewToggle
        view={view}
        onViewChange={setView}
        renderCard={(order) => (
          <AdminOrderCard order={order} {...shippingProps} />
        )}
        loading={!data && !loadError}
        loadingText="Memuat pesanan…"
        error={loadError}
        onRetry={reload}
        emptyText={
          keyword
            ? "Pesanan yang kamu cari belum ditemukan."
            : "Belum ada pesanan."
        }
        pagination={{
          page,
          hasMore: data?.hasMore ?? false,
          disabled: Boolean(rowSaving || searchPending),
          onPageChange: setPage,
        }}
        handleView={(order) => setSelectedId(order.id)}
      />
      {selected && (
        <Modal
          title="Rincian pesanan"
          description={selected.id}
          className="max-w-lg"
          busy={Boolean(rowSaving)}
          onDismiss={() => setSelectedId(null)}
        >
          {shippingAlert}
          <p className="mb-3 font-semibold">{formatPrice(selected.total)}</p>
          <OrderStatus order={selected} compact />
          <OrderDetails order={selected} />
          <ShippingAction order={selected} {...shippingProps} />
        </Modal>
      )}
    </>
  );
}
