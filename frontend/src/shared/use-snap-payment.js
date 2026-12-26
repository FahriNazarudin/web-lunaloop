import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { generatePath, useNavigate } from "react-router";
import { orderDetailPath, routes } from "../utils/routes";

let loading;
let active = false;

function loadSnap({ clientKey, isProduction }) {
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";
    script.dataset.clientKey = clientKey;
    function fail() {
      script.remove();
      loading = undefined;
      reject(new Error("Snap gagal dimuat"));
    }
    script.onerror = fail;
    script.onload = () => (window.snap?.pay ? resolve(window.snap) : fail());
    document.head.append(script);
  });
  return loading;
}

export function useSnapPayment() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return async function pay({ id, payment }) {
    if (active) return;
    active = true;
    let finished = false;
    function finish(success) {
      if (finished) return;
      finished = true;
      active = false;
      navigate(generatePath(routes.order.thankYou, { id }), {
        replace: true,
        state: { success },
      });
    }
    try {
      const snap = await loadSnap(payment);
      snap.pay(payment.token, {
        onSuccess: () => finish(true),
        onPending: () => finish(false),
        onClose: () => finish(false),
        onError: () => {
          toast.error(t("cart.paymentFailed"));
          finish(false);
        },
      });
    } catch {
      active = false;
      toast.error(t("cart.openFailed"));
      navigate(orderDetailPath(id), { replace: true });
    }
  };
}
