import { useEffect, useState } from "react";
import { Link } from "react-router";
import orderAPI from "../../api-backend/order-backend";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";

export function useShipping(user, items, enabled) {
  const [revision, retry] = useState(0);
  const [result, setResult] = useState(null);
  const request =
    enabled && user.address && items.length
      ? JSON.stringify(items.map(({ id, quantity }) => [id, quantity]))
      : null;
  const key = JSON.stringify([user.id, user.address, request, revision]);

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const ids = JSON.parse(request).map(([id]) => id);
    orderAPI
      .shipping(ids, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({
            key,
            international: data.international,
            rate: data.options[0],
          });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setResult({ key, error: error.message });
      });
    return () => controller.abort();
  }, [key, request]);

  return {
    ...(request && result?.key === key ? result : {}),
    refresh: () => retry((n) => n + 1),
  };
}

export function ShippingRates({ shipping, user, busy }) {
  const { error, rate, international, refresh } = shipping;
  return (
    <section className="min-w-0">
      <h3 className="mb-2 font-medium">Pengiriman</h3>
      {error ? (
        <div role="alert" className="grid gap-2 text-sm">
          <p className="text-error-text">{error}</p>
        </div>
      ) : rate ? (
        <div className="flex items-center justify-between gap-2 text-sm">
          <div>
            {rate.service}
            {rate.estimate && (
              <p className="text-xs text-muted">{rate.estimate}</p>
            )}
          </div>
          <span className="font-medium tabular-nums">
            {formatPrice(rate.cost)}
          </span>
        </div>
      ) : user.address ? (
        <p role="status" className="text-sm text-muted">
          Menghitung ongkir…
        </p>
      ) : null}
      {international && (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Belum termasuk pajak dan bea masuk negara tujuan.
        </p>
      )}
      {(!user.address || !user.phone || error) && (
        <Link
          className="mt-2 block text-sm font-medium text-primary underline underline-offset-4"
          to={routes.profile}
        >
          {error
            ? "Periksa data pengiriman di profil"
            : "Lengkapi data pengiriman di profil"}
        </Link>
      )}
    </section>
  );
}
