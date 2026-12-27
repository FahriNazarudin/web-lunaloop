import { useTranslation } from "react-i18next";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/auth/selector";
import { selectOrderList } from "@/store/order/selector";
import { Link } from "react-router";
import TableDetailLayout from "../../components/common/table-detail-layout";
import RequireSession from "../../components/layout/require-session";
import { getOrderList } from "@/store/actions";
import { formatPrice } from "../../utils/format-idr";
import { orderDetailPath, productDetailPath } from "../../utils/routes";
import {
  OrderImage,
  useOrderFormat,
  orderLabel,
  orderAction,
  primaryOrderAction,
  orderBadge,
} from "./order-summary";

const rowColumns =
  "grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[24fr_15fr_17fr_23fr_minmax(12rem,21fr)]";

function OrderListEntry({ order }) {
  const { t } = useTranslation();
  const { orderDate, paymentLabels, shippingLabels } = useOrderFormat();
  const detail = orderDetailPath(order.id);
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const shipping = order.paymentStatus === "paid" && order.shippingStatus;
  const status = shipping || order.paymentStatus;
  const label = shippingLabels[shipping] ?? paymentLabels[order.paymentStatus];
  const number = order.id.slice(0, 8);
  return (
    <div
      className={`${rowColumns} grid items-center gap-x-3 gap-y-2 py-5 lg:py-6`}
    >
      <Link
        to={detail}
        className="flex flex-wrap items-center gap-3 font-semibold text-primary hover:underline"
        aria-label={t("orders.number", { number })}
      >
        <span className="flex -space-x-3">
          {order.items.slice(0, 3).map((item) => (
            <OrderImage
              key={item.id}
              item={item}
              className="size-10 rounded-full border-[3px] border-paper lg:size-11"
            />
          ))}
        </span>
        #{number}
      </Link>
      <time
        dateTime={order.createdAt}
        className="col-start-1 row-start-2 text-sm text-muted lg:col-auto lg:row-auto lg:text-base lg:text-ink"
      >
        {orderDate.format(new Date(order.createdAt))}
      </time>
      <span
        data-status={status}
        className={`${orderBadge(status)} col-start-2 row-start-1 justify-self-end max-[521px]:max-w-32 max-[521px]:text-center lg:col-auto lg:row-auto lg:justify-self-start`}
      >
        {label}
      </span>
      <div className="flex flex-wrap items-baseline gap-x-2 max-[521px]:col-span-full">
        <strong className="font-semibold">{formatPrice(order.total)}</strong>
        <span className="text-sm text-muted">
          {t("orders.forItems", { count: quantity })}
        </span>
      </div>
      <div className="min-[521px]:col-start-2 min-[521px]:row-span-2 min-[521px]:row-start-2 max-[521px]:col-span-full max-[521px]:row-start-4 flex flex-wrap justify-end gap-2 lg:col-auto lg:row-auto">
        {shipping === "shipped" && (
          <Link className={primaryOrderAction} to={detail + "#pengiriman"}>
            {t("orders.track")}
          </Link>
        )}
        {shipping === "delivered" &&
          order.items.length === 1 &&
          order.items[0].productId && (
            <Link
              className={orderAction}
              to={productDetailPath(order.items[0].productId)}
            >
              {t("orders.buyAgain")}
            </Link>
          )}
        <Link
          className={orderAction}
          aria-label={t("orders.view", { number })}
          to={detail}
        >
          {t("common.view")}
        </Link>
      </div>
    </div>
  );
}

function OrderList() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const viewId = useId();
  const dispatch = useDispatch();
  const userId = useSelector(selectCurrentUser)?.id;
  const orderList = useSelector(selectOrderList);
  const key = JSON.stringify([viewId, userId, page, revision]);
  const { data, error } = orderList.key === key ? orderList : {};

  useEffect(() => {
    if (userId) dispatch(getOrderList({ key, page, admin: false }));
  }, [dispatch, key, page, userId]);

  return (
    <div className="container pt-6 pb-10 tablet:py-12">
      <h1 className="mb-6 text-2xl font-bold tracking-tight tablet:mb-10 tablet:text-3xl">
        {t("nav.account.orders")}
      </h1>
      {data?.orders.length > 0 && (
        <div
          aria-hidden="true"
          className={`${rowColumns} ${orderLabel} hidden gap-x-3 pb-4 lg:grid`}
        >
          <span>{t("orders.title")}</span>
          <span>{t("common.date")}</span>
          <span>{t("common.status")}</span>
          <span>{t("common.total")}</span>
        </div>
      )}
      <TableDetailLayout
        caption={t("orders.list")}
        rows={data?.orders}
        view="card"
        showViewToggle={false}
        cardGridClassName="gap-0 divide-y divide-outline border-y border-outline lg:grid-cols-1"
        renderCard={(order) => <OrderListEntry order={order} />}
        loading={!data && !error}
        loadingText={t("orders.loading")}
        error={error}
        onRetry={() => setRevision((current) => current + 1)}
        emptyText={t("orders.empty")}
        pagination={
          (page > 1 || data?.hasMore) && {
            page,
            hasMore: data?.hasMore ?? false,
            onPageChange: setPage,
          }
        }
      />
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
