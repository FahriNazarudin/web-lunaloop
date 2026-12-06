import {
  ChevronRight,
  CircleCheck,
  Clock3,
  Package,
  Plus,
  ReceiptText,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useEffect, useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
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
import { getDashboard } from "../../store/admin";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";
import { orderDate, paymentLabels } from "../orders/order-summary";

const formatCount = new Intl.NumberFormat("id-ID");
const shortcuts = [
  { title: "Tambah produk", to: routes.admin.addProduct, Icon: Plus },
  { title: "Kelola produk", to: routes.admin.products, Icon: Package },
  { title: "Lihat pesanan", to: routes.admin.orders, Icon: ReceiptText },
  { title: "Lihat pelanggan", to: routes.admin.customer, Icon: UsersRound },
];
const metrics = [
  {
    key: "productCount",
    title: "Total produk",
    to: routes.admin.products,
    Icon: Package,
  },
  {
    key: "activeProductCount",
    title: "Produk aktif",
    to: routes.admin.products,
    Icon: CircleCheck,
  },
  {
    key: "orderCount",
    title: "Total pesanan",
    to: routes.admin.orders,
    Icon: ReceiptText,
  },
  {
    key: "pendingOrderCount",
    title: "Menunggu pembayaran",
    to: routes.admin.orders,
    Icon: Clock3,
  },
  {
    key: "customerCount",
    title: "Total pelanggan",
    to: routes.admin.customer,
    Icon: UsersRound,
  },
];
const activities = [
  {
    key: "recentOrders",
    title: "Pesanan",
    to: routes.admin.orders,
    Icon: ReceiptText,
    emptyText: "Belum ada pesanan.",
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
    title: "Produk",
    to: routes.admin.products,
    Icon: Package,
    emptyText: "Belum ada produk.",
    renderRow: (product) => (
      <ActivityRow
        key={product.id}
        Icon={Package}
        name={product.name}
        detail={orderDate.format(new Date(product.createdAt))}
        status={product.status === "active" ? "Aktif" : "Nonaktif"}
        positive={product.status === "active"}
      />
    ),
  },
  {
    key: "recentCustomers",
    title: "Pelanggan",
    to: routes.admin.customer,
    Icon: UsersRound,
    emptyText: "Belum ada pelanggan.",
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

export default function AdminDashboard() {
  const key = useId();
  const dispatch = useDispatch();
  const dashboard = useSelector((state) => state.admin.dashboard);
  const name = useSelector((state) => state.auth.session.user?.name);
  const firstName = name?.trim().split(/\s+/)[0] || "Admin";
  const { data, error } = dashboard.key === key ? dashboard : {};
  const loading = !data && !error;

  useEffect(() => {
    dispatch(getDashboard(key));
  }, [dispatch, key]);

  return (
    <div className="grid gap-6 sm:gap-7">
      <header className="admin-dashboard-welcome grid gap-6 rounded-3xl p-5 text-ink sm:min-h-52 sm:p-7 lg:p-8">
        <div>
          <h1 className="break-anywhere text-3xl font-semibold tracking-tight sm:text-4xl">
            Halo, {firstName}.
          </h1>
          <p className="mt-1 text-sm text-white/90 sm:text-base">
            Dashboard LunaLoop
          </p>
        </div>
        <nav
          aria-label="Aksi cepat"
          className="grid grid-cols-2 items-end gap-2 mobile:grid-cols-4 sm:flex sm:flex-wrap sm:justify-end"
        >
          {shortcuts.map(({ title, to, Icon }) => (
            <Button
              key={to}
              asChild
              variant="ghost"
              className="h-auto min-w-0 flex-col gap-2 rounded-2xl px-2 py-2 text-center sm:min-w-24"
            >
              <Link to={to}>
                <span className="grid size-11 place-items-center rounded-full border border-white/30 bg-white/10 sm:size-12">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {title}
              </Link>
            </Button>
          ))}
        </nav>
      </header>

      {error ? (
        <div className="grid justify-items-start gap-2">
          <Status tone="error">{error}</Status>
          <Button
            variant="outline"
            className="min-h-11"
            type="button"
            onClick={() => dispatch(getDashboard(key))}
          >
            Coba lagi
          </Button>
        </div>
      ) : (
        <>
          <section
            aria-label="Ringkasan toko"
            aria-busy={loading}
            className="grid gap-3 mobile:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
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
            <h2
              id="dashboard-recent"
              className="text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Aktivitas terbaru
            </h2>
            <div className="grid gap-3 xl:grid-cols-3">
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
        </>
      )}
    </div>
  );
}

function DashboardMetric({ title, value, to, Icon, loading }) {
  return (
    <Card className="min-w-0 rounded-2xl bg-paper pt-0">
      <Link
        to={to}
        className="flex h-full flex-col rounded-[inherit] hover:bg-surface focus-visible:!outline-offset-2"
      >
        <CardHeader className="flex-row items-start justify-between gap-2 p-4 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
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
            <p className="break-anywhere text-3xl font-semibold tabular-nums tracking-tight">
              {value == null ? "—" : formatCount.format(value)}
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
  return (
    <Card className="min-w-0 rounded-2xl bg-paper pt-0">
      <CardHeader className="p-0">
        <CardTitle className="text-base" role="heading" aria-level={3}>
          <Link
            to={to}
            className="flex min-h-12 items-center gap-2.5 rounded-t-2xl border-b border-outline px-4 hover:bg-surface focus-visible:!outline-offset-2"
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {title}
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
            {items ? emptyText : "Aktivitas belum tersedia."}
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
        <p className="break-anywhere text-sm font-medium leading-tight">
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
