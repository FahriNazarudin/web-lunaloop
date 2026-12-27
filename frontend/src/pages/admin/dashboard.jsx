import { useTranslation } from "react-i18next";
import {
  ChevronRight,
  CircleCheck,
  Clock3,
  Package,
  ReceiptText,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useEffect, useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectDashboard } from "@/store/admin/selector";
import { Link } from "react-router";
import AdminHeading from "./admin-heading";
import Status from "../../components/common/status";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Skeleton } from "../../components/ui/skeleton";
import { cn } from "../../lib/utils";
import { getDashboard } from "@/store/actions";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";
import { useOrderFormat } from "../orders/order-summary";

const metrics = [
  {
    key: "productCount",
    title: "dashboard.products",
    to: routes.admin.products,
    Icon: Package,
  },
  {
    key: "activeProductCount",
    title: "dashboard.active",
    to: routes.admin.products,
    Icon: CircleCheck,
  },
  {
    key: "orderCount",
    title: "dashboard.orders",
    to: routes.admin.orders,
    Icon: ReceiptText,
  },
  {
    key: "pendingOrderCount",
    title: "dashboard.unpaid",
    to: routes.admin.orders,
    Icon: Clock3,
  },
  {
    key: "customerCount",
    title: "dashboard.customers",
    to: routes.admin.customer,
    Icon: UsersRound,
  },
];

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { orderDate, paymentLabels } = useOrderFormat();
  const activities = [
    {
      key: "recentOrders",
      title: "orders.title",
      to: routes.admin.orders,
      Icon: ReceiptText,
      emptyText: "orders.empty",
      renderRow: (order) => (
        <ActivityRow
          key={order.id}
          Icon={ReceiptText}
          name={order.recipientName}
          detail={formatPrice(order.total)}
          status={paymentLabels[order.paymentStatus]}
          positive={order.paymentStatus === "paid"}
        />
      ),
    },
    {
      key: "recentProducts",
      title: "admin.products",
      to: routes.admin.products,
      Icon: Package,
      emptyText: "products.empty",
      renderRow: (product) => (
        <ActivityRow
          key={product.id}
          Icon={Package}
          name={product.name}
          detail={orderDate.format(new Date(product.createdAt))}
          status={t(
            product.status === "active"
              ? "products.active"
              : "products.inactive",
          )}
          positive={product.status === "active"}
        />
      ),
    },
    {
      key: "recentCustomers",
      title: "admin.customers",
      to: routes.admin.customer,
      Icon: UsersRound,
      emptyText: "customers.empty",
      renderRow: (customer) => (
        <ActivityRow
          key={customer.id}
          Icon={UserRound}
          name={customer.name}
          detail={orderDate.format(new Date(customer.createdAt))}
        />
      ),
    },
  ];

  const key = useId();
  const dispatch = useDispatch();
  const dashboard = useSelector(selectDashboard);
  const { data, error } = dashboard.key === key ? dashboard : {};
  const loading = !data && !error;

  useEffect(() => {
    dispatch(getDashboard({ key }));
  }, [dispatch, key]);

  return (
    <>
      <AdminHeading title={t("admin.dashboard")} />

      {error ? (
        <div className="grid justify-items-start gap-2">
          <Status tone="error">{error}</Status>
          <Button
            variant="outline"
            className="min-h-11"
            type="button"
            onClick={() => dispatch(getDashboard({ key }))}
          >
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:gap-7">
          <section
            aria-label={t("dashboard.overview")}
            aria-busy={loading}
            className="grid grid-cols-2 gap-2 lg:grid-cols-3 lg:gap-4 xl:grid-cols-5"
          >
            {metrics.map(({ key, ...metric }) => (
              <DashboardMetric
                key={key}
                {...metric}
                value={data?.[key]}
                loading={loading}
              />
            ))}
          </section>

          <section
            aria-labelledby="dashboard-recent"
            aria-busy={loading}
            className="grid gap-3"
          >
            <h2 id="dashboard-recent" className="text-base font-semibold">
              {t("dashboard.activity")}
            </h2>
            <div className="grid gap-3 xl:grid-cols-2 [&>*:first-child]:xl:col-span-2">
              {activities.map(({ key, ...activity }) => (
                <DashboardActivity
                  key={key}
                  {...activity}
                  items={data?.[key]}
                  loading={loading}
                />
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function DashboardMetric({ title, value, to, Icon, loading }) {
  const { t, i18n } = useTranslation();
  return (
    <Card className="rounded-panel border border-outline bg-paper min-w-0">
      <Link
        to={to}
        className="flex h-full flex-col rounded-[inherit] hover:bg-surface focus-visible:!outline-offset-2"
      >
        <CardHeader className="flex-row items-start justify-between gap-2 p-4 pb-2">
          <CardTitle className="text-sm font-medium">{t(title)}</CardTitle>
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        </CardHeader>
        <CardContent className="mt-auto flex items-center gap-2 px-4 pb-4 pt-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tinted-surface">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          {loading ? (
            <Skeleton
              className="h-8 w-14 bg-subtle motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <p className="[overflow-wrap:anywhere] text-xl font-semibold tabular-nums tracking-tight">
              {value == null ? "—" : value.toLocaleString(i18n.language)}
            </p>
          )}
        </CardContent>
      </Link>
    </Card>
  );
}

function DashboardActivity({
  title,
  to,
  Icon,
  items,
  loading,
  emptyText,
  renderRow,
}) {
  const { t } = useTranslation();
  return (
    <Card className="rounded-panel border border-outline bg-paper min-w-0">
      <CardHeader className="p-0">
        <CardTitle className="text-base" role="heading" aria-level={3}>
          <Link
            to={to}
            className="flex min-h-12 items-center gap-2.5 rounded-t-2xl border-b border-outline px-4 hover:bg-surface focus-visible:!outline-offset-2"
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {t(title)}
            <ChevronRight
              className="ml-auto size-4 shrink-0"
              aria-hidden="true"
            />
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 py-2">
        {loading ? (
          <Skeleton
            className="my-2 h-40 bg-subtle motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : items?.length ? (
          <ul className="divide-y divide-outline">{items.map(renderRow)}</ul>
        ) : (
          <p className="py-4 text-sm text-muted">
            {items ? t(emptyText) : t("dashboard.unavailable")}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ActivityRow({ Icon, name, detail, status, positive }) {
  return (
    <li className="flex min-h-14 items-center gap-2.5 py-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-tinted-surface">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="[overflow-wrap:anywhere] text-sm font-medium leading-tight">
          {name}
        </p>
        <p className="mt-0.5 text-xs text-muted">{detail}</p>
      </div>
      {status ? (
        <Badge
          variant="secondary"
          className={cn(
            "max-w-[45%] shrink-0 rounded-full text-xs leading-tight",
            positive && "bg-success-surface text-success-text",
          )}
        >
          {status}
        </Badge>
      ) : null}
    </li>
  );
}
