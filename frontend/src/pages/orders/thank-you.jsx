import { useTranslation } from "react-i18next";
import { Check, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router";
import orderAPI from "../../api-backend/order-backend";
import Status from "../../components/common/status";
import RequireSession from "../../components/layout/require-session";
import { Button } from "../../components/ui/button";
import { orderDetailPath, routes } from "../../utils/routes";

function Confirmation({ id }) {
  const { t } = useTranslation();
  const { state } = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);
  const detail = orderDetailPath(id);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    async function verify(retries) {
      try {
        const result = await orderAPI.refresh(id, signal);
        if (signal.aborted) return;
        if (result.paymentStatus === "pending" && retries > 0) {
          timer = setTimeout(() => verify(retries - 1), 1500);
          return;
        }
        setOrder(result);
      } catch {
        if (!signal.aborted) setError(true);
      }
    }
    verify(state?.success === false ? 0 : 3);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [id, state]);

  if (error)
    return (
      <div className="shop-container shop-page text-center">
        <Status tone="error">{t("orders.checkFailed")}</Status>
        <Link className="text-primary underline" to={detail}>
          {t("orders.check")}
        </Link>
      </div>
    );
  if (!order)
    return (
      <div className="shop-container shop-page">
        <Status>{t("orders.verifying")}</Status>
      </div>
    );
  if (order.paymentStatus !== "paid") return <Navigate replace to={detail} />;

  const name = order.recipientName.trim().split(/\s+/)[0];
  return (
    <section
      className="shop-container flex min-h-[70dvh] flex-col items-center justify-center py-16 text-center"
      aria-labelledby="thanks"
    >
      <div className="mb-8 grid size-20 place-items-center rounded-full border-[3px] border-success-text bg-success-surface text-success-text tablet:size-24">
        <Check className="size-1/2" strokeWidth={2} aria-hidden="true" />
      </div>
      <h1
        id="thanks"
        className="max-w-full break-anywhere text-3xl font-bold tracking-tight text-ink tablet:text-5xl"
      >
        {t("orders.thanks")}
        {name && `, ${name}`}!
      </h1>
      <p className="mt-5 max-w-lg text-base leading-relaxed text-muted tablet:text-lg">
        {t("orders.paidFor")}{" "}
        <strong className="text-ink">#{id.slice(0, 8)}</strong>{" "}
        {t("orders.success")} {t("orders.checkShipping")}
      </p>
      <div className="mt-9 flex w-full max-w-xs flex-col gap-3 tablet:w-auto tablet:max-w-none tablet:flex-row">
        <Button
          asChild
          className="h-14 rounded-full bg-primary px-8 text-base font-semibold text-on-primary hover:bg-primary-hover"
        >
          <Link to={detail}>
            <Package size={18} aria-hidden="true" /> {t("orders.trackOrder")}
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-14 rounded-full border-2 border-primary px-8 text-base font-semibold text-primary hover:bg-tinted-surface hover:text-control-text"
        >
          <Link to={routes.product.index}>{t("orders.continue")}</Link>
        </Button>
      </div>
    </section>
  );
}

export default function ThankYou() {
  const { id } = useParams();
  return (
    <RequireSession>
      <Confirmation key={id} id={id} />
    </RequireSession>
  );
}
