import { useTranslation } from "react-i18next";
import { Check, Package } from "lucide-react";
import { useEffect, useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetPayment, verifyPayment } from "@/store/actions";
import { selectPayment } from "@/store/order/selector";
import { Link, Navigate, useLocation, useParams } from "react-router";
import Status from "../../components/common/status";
import RequireSession from "../../components/layout/require-session";
import { Button } from "../../components/ui/button";
import { orderDetailPath, routes } from "../../utils/routes";

function Confirmation({ id }) {
  const { t } = useTranslation();
  const { state } = useLocation();
  const dispatch = useDispatch();
  const key = useId();
  const payment = useSelector(selectPayment);
  const { data: order, error } = payment.key === key ? payment : {};
  const detail = orderDetailPath(id);
  const retries = state?.success === false ? 0 : 3;

  useEffect(() => {
    dispatch(verifyPayment({ key, id, retries }));
    return () => dispatch(resetPayment());
  }, [dispatch, key, id, retries]);

  if (error)
    return (
      <div className="container pt-6 pb-10 tablet:py-12 text-center">
        <Status tone="error">{t("orders.checkFailed")}</Status>
        <Link className="text-primary underline" to={detail}>
          {t("orders.check")}
        </Link>
      </div>
    );
  if (!order)
    return (
      <div className="container pt-6 pb-10 tablet:py-12">
        <Status>{t("orders.verifying")}</Status>
      </div>
    );
  if (order.paymentStatus !== "paid") return <Navigate replace to={detail} />;

  const name = order.recipientName.trim().split(/\s+/)[0];
  return (
    <section
      className="container flex min-h-[70dvh] flex-col items-center justify-center py-16 text-center"
      aria-labelledby="thanks"
    >
      <div className="mb-8 grid size-20 place-items-center rounded-full border-[3px] border-success-text bg-success-surface text-success-text tablet:size-24">
        <Check className="size-1/2" strokeWidth={2} aria-hidden="true" />
      </div>
      <h1
        id="thanks"
        className="max-w-full [overflow-wrap:anywhere] text-3xl font-bold tracking-tight text-ink tablet:text-5xl"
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
