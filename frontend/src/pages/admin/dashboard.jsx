import { statusClasses } from "../../components/common/status";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { useEffect, useId } from "react";
import { ShoppingBag, UsersRound } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getDashboard } from "../../store/admin";

const formatCount = new Intl.NumberFormat("id-ID");

export default function AdminDashboard() {
  const key = useId();
  const dispatch = useDispatch();
  const { dashboard } = useSelector((state) => state.admin);
  const { data: counts, error } = dashboard.key === key ? dashboard : {};

  useEffect(() => {
    dispatch(getDashboard(key));
  }, [dispatch, key]);

  return (
    <section>
      <div className="admin-heading mb-6 flex flex-wrap items-center justify-between gap-4  pb-4">
        <h1>Dashboard</h1>
      </div>
      {error ? (
        <>
          <p className={statusClasses("error")} role="alert">
            {error}
          </p>
          <Button
            variant="outline"
            className="min-h-11"
            type="button"
            onClick={() => dispatch(getDashboard(key))}
          >
            Coba lagi
          </Button>
        </>
      ) : counts ? (
        <div className="grid max-w-4xl gap-4 mobile:grid-cols-2">
          <DashboardMetric
            title="Jumlah customer"
            value={counts.customerCount}
            Icon={UsersRound}
          />
          <DashboardMetric
            title="Jumlah produk"
            value={counts.productCount}
            Icon={ShoppingBag}
          />
        </div>
      ) : (
        <p role="status">Memuat ringkasan…</p>
      )}
    </section>
  );
}

function DashboardMetric({ title, value, Icon }) {
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-2 p-4 tablet:p-6">
        <CardTitle>{title}</CardTitle>
        <Icon className="shrink-0" size={22} aria-hidden="true" />
      </CardHeader>
      <CardContent className="px-4 pb-4 tablet:px-6 tablet:pb-6">
        <p className="break-anywhere text-3xl font-bold tabular-nums">
          {formatCount.format(value)}
        </p>
      </CardContent>
    </Card>
  );
}
