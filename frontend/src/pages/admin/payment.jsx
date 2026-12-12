import PageBanner from "../../components/common/page-banner";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Modal from "../../components/common/modal";
import { statusClasses } from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import { changeShipping, getOrders } from "../../store/order";
import { formatPrice } from "../../utils/format-idr";
import {
  orderDate,
  OrderDetails,
  OrderStatus,
  paymentLabels,
  shippingLabels,
} from "../orders/order-summary";

const orderColumns = [
  {
    key: "id",
    header: "ID",
    rowHeader: true,
    cellClassName: "min-w-36 break-anywhere font-mono text-xs",
  },
  {
    key: "createdAt",
    header: "Tanggal Pemesanan",
    cellClassName: "whitespace-nowrap",
    render: ({ createdAt }) => orderDate.format(new Date(createdAt)),
  },
  {
    key: "recipientName",
    header: "Penerima",
    cellClassName: "min-w-28 break-anywhere",
  },
  {
    key: "total",
    header: "Total Harga",
    cellClassName: "whitespace-nowrap text-right tabular-nums",
    render: ({ total }) => formatPrice(total),
  },
  {
    key: "totalQuantity",
    header: "Total Barang",
    cellClassName: "text-right tabular-nums",
    render: ({ items }) =>
      items.reduce((total, item) => total + item.quantity, 0),
  },
  {
    key: "paymentStatus",
    header: "Status Pembayaran",
    cellClassName: "min-w-28",
    render: ({ paymentStatus }) =>
      paymentLabels[paymentStatus] ?? "Status belum tersedia",
  },
  {
    key: "shippingStatus",
    header: "Status Pengiriman",
    cellClassName: "min-w-28",
    render: ({ shippingStatus }) =>
      shippingLabels[shippingStatus] ?? "Belum diproses",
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

export default function PaymentAdminPage() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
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
      <PageBanner title="Pesanan & Pembayaran" />
      <TableDetailLayout
        caption="Daftar pesanan"
        searchProps={{
          value: search,
          onChange: setSearch,
          label: "Cari nama penerima atau ID lengkap pesanan",
          disabled: Boolean(rowSaving),
        }}
        columns={orderColumns}
        rows={data?.orders}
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
