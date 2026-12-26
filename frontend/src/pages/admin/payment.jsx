import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router";
import OrderReceipt from "../orders/order-receipt";
import AdminHeading from "./admin-heading";
import { routes } from "../../utils/routes";
import Status from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import { changeShipping, getOrders } from "../../store/order";
import { formatPrice } from "../../utils/format-idr";
import {
  orderDate,
  paymentLabels,
  shippingLabels,
} from "../orders/order-summary";

const orderColumns = [
  {
    key: "id",
    header: "ID",
    rowHeader: true,
    render: ({ id }) => (
      <Link
        className="underline underline-offset-4 hover:text-primary"
        to={encodeURIComponent(id)}
      >
        {id}
      </Link>
    ),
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

function ShippingAction({ order, requestKey, onSaved }) {
  const dispatch = useDispatch();
  const shipping = useSelector((state) => state.order.shipping);
  const { id, paymentStatus, shippingStatus } = order;
  const canShip = shippingStatus === "processing" && paymentStatus === "paid";
  const canDeliver = shippingStatus === "shipped";
  if (!canShip && !canDeliver) return null;

  function moveShipping() {
    if (shipping.id) return;
    dispatch(
      changeShipping({
        key: requestKey,
        id,
        status: canShip ? "shipped" : "delivered",
        onSuccess: onSaved,
      }),
    );
  }

  return (
    <>
      {shipping.key === requestKey && shipping.error && (
        <div className="w-full">
          <Status tone="error">{shipping.error}</Status>
        </div>
      )}
      <button
        type="button"
        className="order-action order-solid disabled:cursor-wait disabled:opacity-60"
        disabled={Boolean(shipping.id)}
        onClick={moveShipping}
      >
        {shipping.id === id
          ? "Menyimpan…"
          : canShip
            ? "Tandai dikirim"
            : "Tandai sampai di lokasi"}
      </button>
    </>
  );
}

function OrderDetailPage({ order, loading, error, reload, requestKey }) {
  return (
    <>
      <AdminHeading
        to={routes.admin.orders}
        parent="Pesanan"
        title="Detail pesanan"
      />
      {loading ? (
        <Status>Memuat detail pesanan…</Status>
      ) : error ? (
        <>
          <Status tone="error">{error}</Status>
          <Button variant="outline" className="min-h-11" onClick={reload}>
            Coba lagi
          </Button>
        </>
      ) : !order ? (
        <Status tone="error">Pesanan tidak ditemukan.</Status>
      ) : (
        <div className="order-receipt [&_h2]:text-base [&_h2]:font-semibold">
          <OrderReceipt order={order} admin>
            <ShippingAction
              order={order}
              requestKey={requestKey}
              onSaved={reload}
            />
          </OrderReceipt>
        </div>
      )}
    </>
  );
}

export default function PaymentAdminPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listPage, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [listKeyword, setKeyword] = useState("");
  const page = id ? 1 : listPage;
  const keyword = id ?? listKeyword;
  const viewId = useId();
  const dispatch = useDispatch();
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const { orderList } = useSelector((state) => state.order);
  const userId = user?.id;
  const key = JSON.stringify([viewId, userId, id, page, keyword, revision]);
  const { data, error: loadError } = orderList.key === key ? orderList : {};
  const nextKeyword = search.trim();
  const searchPending = !id && nextKeyword !== listKeyword;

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

  if (id) {
    // Admin search also matches recipient names. Only show the exact order ID.
    const order = data?.orders.find((item) => item.id === id.toLowerCase());
    return (
      <OrderDetailPage
        order={order}
        loading={!data && !loadError}
        error={loadError}
        requestKey={key}
        reload={reload}
      />
    );
  }

  return (
    <>
      <AdminHeading title="Pesanan" />
      <TableDetailLayout
        caption="Daftar pesanan"
        searchProps={{
          value: search,
          onChange: setSearch,
          label: "Cari nama penerima atau ID lengkap pesanan",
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
          disabled: searchPending,
          onPageChange: setPage,
        }}
        handleView={(order) => navigate(encodeURIComponent(order.id))}
      />
    </>
  );
}
