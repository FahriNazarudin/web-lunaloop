import { useTranslation } from "react-i18next";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/auth/selector";
import { selectOrderById } from "@/store/order/selector";
import { useParams } from "react-router";
import { useSnapPayment } from "../../shared/use-snap-payment";
import Status from "../../components/common/status";
import RequireSession from "../../components/layout/require-session";
import { Button } from "../../components/ui/button";
import { getOrderById, resetOrderById } from "@/store/actions";
import { primaryOrderAction } from "./order-summary";
import OrderReceipt, { receiptPrint } from "./order-receipt";

function OrderDetailView({ id }) {
  const { t } = useTranslation();
  const [revision, setRevision] = useState(0);
  const pay = useSnapPayment();
  const viewId = useId();
  const dispatch = useDispatch();
  const { id: userId, email } = useSelector(selectCurrentUser);
  const orderDetail = useSelector(selectOrderById);
  const key = JSON.stringify([viewId, userId, id, revision]);
  const {
    data: order,
    error,
    isLoading: loading = false,
  } = orderDetail.key === key ? orderDetail : { isLoading: true };

  useEffect(() => {
    dispatch(getOrderById({ key, id }));
    return () => dispatch(resetOrderById());
  }, [dispatch, key, id]);

  function checkStatus() {
    setRevision((current) => current + 1);
  }

  return (
    <div
      id="receipt"
      className={`container pt-6 pb-10 tablet:py-12 ${receiptPrint}`}
    >
      {error && <Status tone="error">{error}</Status>}
      {error && (
        <Button
          variant="outline"
          className="my-3 min-h-11"
          onClick={checkStatus}
        >
          {t("common.retry")}
        </Button>
      )}
      {order ? (
        <OrderReceipt order={order} email={email} loading={loading}>
          {order.payment && !loading && (
            <button className={primaryOrderAction} onClick={() => pay(order)}>
              {t("orders.resume")}
            </button>
          )}
        </OrderReceipt>
      ) : (
        loading && <Status>{t("orders.loading")}</Status>
      )}
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  return (
    <RequireSession>
      <OrderDetailView id={id} key={id} />
    </RequireSession>
  );
}
