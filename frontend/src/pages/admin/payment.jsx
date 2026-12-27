import { useTranslation } from "react-i18next";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectShipping, selectOrderList } from "@/store/order/selector";
import { selectCurrentUser } from "@/store/auth/selector";
import { Link, useNavigate, useParams } from "react-router";
import OrderReceipt, { receiptPrint } from "../orders/order-receipt";
import AdminHeading from "./admin-heading";
import { routes } from "../../utils/routes";
import Status from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import { updateShipping, getOrderList } from "@/store/actions";
import { formatPrice } from "../../utils/format-idr";
import { primaryOrderAction, useOrderFormat } from "../orders/order-summary";

function ShippingAction({ order, requestKey, onSaved }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const shipping = useSelector(selectShipping);
  const { id, paymentStatus, shippingStatus } = order;
  const canShip = shippingStatus === "processing" && paymentStatus === "paid";
  const canDeliver = shippingStatus === "shipped";
  if (!canShip && !canDeliver) return null;

  function moveShipping() {
    if (shipping.id) return;
    dispatch(
      updateShipping({
        key: requestKey,
        id,
        shippingStatus: canShip ? "shipped" : "delivered",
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
        className={`${primaryOrderAction} disabled:cursor-wait disabled:opacity-60`}
        disabled={Boolean(shipping.id)}
        onClick={moveShipping}
      >
        {shipping.id === id
          ? t("common.saving")
          : canShip
            ? t("orders.markShipped")
            : t("orders.markDelivered")}
      </button>
    </>
  );
}

function OrderDetailPage({ order, loading, error, reload, requestKey }) {
  const { t } = useTranslation();
  return (
    <>
      <AdminHeading
        to={routes.admin.orders}
        parent={t("orders.title")}
        title={t("orders.details")}
      />
      {loading ? (
        <Status>{t("orders.loadingDetails")}</Status>
      ) : error ? (
        <>
          <Status tone="error">{error}</Status>
          <Button variant="outline" className="min-h-11" onClick={reload}>
            {t("common.retry")}
          </Button>
        </>
      ) : !order ? (
        <Status tone="error">{t("orders.notFound")}</Status>
      ) : (
        <div
          id="receipt"
          className={`${receiptPrint} [&_h2]:text-base [&_h2]:font-semibold`}
        >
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
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { orderDate, paymentLabels, shippingLabels } = useOrderFormat();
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
      cellClassName: "min-w-36 [overflow-wrap:anywhere] font-mono text-xs",
    },
    {
      key: "createdAt",
      header: t("orders.placedOn"),
      cellClassName: "whitespace-nowrap",
      render: ({ createdAt }) => orderDate.format(new Date(createdAt)),
    },
    {
      key: "recipientName",
      header: t("orders.recipient"),
      cellClassName: "min-w-28 [overflow-wrap:anywhere]",
    },
    {
      key: "total",
      header: t("orders.totalPrice"),
      cellClassName: "whitespace-nowrap text-right tabular-nums",
      render: ({ total }) => formatPrice(total),
    },
    {
      key: "totalQuantity",
      header: t("orders.totalItems"),
      cellClassName: "text-right tabular-nums",
      render: ({ items }) =>
        items.reduce((total, item) => total + item.quantity, 0),
    },
    {
      key: "paymentStatus",
      header: t("orders.paymentStatus"),
      cellClassName: "min-w-28",
      render: ({ paymentStatus }) =>
        paymentLabels[paymentStatus] ?? t("orders.statusUnknown"),
    },
    {
      key: "shippingStatus",
      header: t("orders.shippingStatus"),
      cellClassName: "min-w-28",
      render: ({ shippingStatus }) =>
        shippingLabels[shippingStatus] ?? t("orders.notProcessed"),
    },
  ];

  const [listPage, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [listKeyword, setKeyword] = useState("");
  const page = id ? 1 : listPage;
  const keyword = id ?? listKeyword;
  const viewId = useId();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const orderList = useSelector(selectOrderList);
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
    if (userId) dispatch(getOrderList({ key, admin: true, page, keyword }));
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
      <AdminHeading title={t("orders.title")} />
      <TableDetailLayout
        framed
        caption={t("orders.list")}
        searchProps={{
          value: search,
          onChange: setSearch,
          label: t("orders.search"),
        }}
        columns={orderColumns}
        rows={data?.orders}
        loading={!data && !loadError}
        loadingText={t("orders.loading")}
        error={loadError}
        onRetry={reload}
        emptyText={keyword ? t("orders.noResults") : t("orders.empty")}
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
