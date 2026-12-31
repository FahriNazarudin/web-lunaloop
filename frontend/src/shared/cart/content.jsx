import StorePhoto from "../../components/common/store-photo";
import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { ArrowRight, Minus, Plus, ShoppingCart, X } from "lucide-react";
import { useEffect, useId } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { selectCart } from "@/store/cart/selector";
import { selectCurrentUser } from "@/store/auth/selector";
import { selectCheckout } from "@/store/order/selector";
import { Link } from "react-router";
import { useSnapPayment } from "../use-snap-payment";
import Status from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { ShippingRates, useShipping } from "./shipping";
import {
  checkout,
  deleteCartItem,
  getCart,
  updateCartItem,
} from "@/store/actions";
import { formatPrice } from "../../utils/format-idr";
import { routes, productDetailPath } from "../../utils/routes";

const subtotal = ({ price, quantity }) => BigInt(price) * BigInt(quantity);

function QuantityControl({ item, saving, maxQuantity, onAdjust }) {
  const { t } = useTranslation();
  const label = t("cart.variant", {
    name: item.name,
    variant: item.categoryName,
  });

  return (
    <div
      className="inline-flex max-w-full items-center rounded-full border border-outline text-center text-sm tabular-nums"
      role="group"
      aria-label={t("cart.quantity", { label })}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 shrink-0 rounded-full hover:bg-transparent hover:text-control-line"
        aria-label={t("cart.decrease", { label })}
        disabled={saving || item.quantity === 1}
        onClick={() => onAdjust(-1)}
      >
        <Minus size={16} aria-hidden="true" />
      </Button>
      <span
        className="min-w-6 [overflow-wrap:anywhere] px-1"
        aria-live="polite"
      >
        {item.quantity}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 shrink-0 rounded-full hover:bg-transparent hover:text-control-line"
        aria-label={t("cart.increase", { label })}
        disabled={saving || item.quantity >= maxQuantity}
        onClick={() => onAdjust(1)}
      >
        <Plus size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}

const rowGrid =
  "grid items-center gap-2 tablet:grid-cols-[4.5rem_minmax(0,1fr)_6.5rem_7.5rem_7rem_2.75rem] tablet:gap-3";

function CartItemCard({ item, busy, maxQuantity, onAdjust, onRemove }) {
  const { t } = useTranslation();
  return (
    <article
      className={`${rowGrid} grid-cols-[3.5rem_minmax(0,1fr)_2.75rem] py-5`}
    >
      <div className="aspect-square overflow-hidden rounded-xl bg-photo-surface">
        {item.imageUri && (
          <StorePhoto className="size-full object-cover" src={item.imageUri} alt="" />
        )}
      </div>
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h2 className="font-semibold">
          <Link
            className="hover:underline"
            to={productDetailPath(item.productId)}
          >
            {item.name}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-muted">{item.categoryName}</p>
        <p className="text-sm text-muted tablet:hidden">
          {formatPrice(item.price)}
        </p>
      </div>
      <span className="hidden [overflow-wrap:anywhere] text-sm tabular-nums tablet:block">
        {formatPrice(item.price)}
      </span>
      <div className="col-span-3 row-start-2 flex flex-wrap items-center justify-between gap-3 tablet:contents">
        <QuantityControl
          item={item}
          saving={busy}
          maxQuantity={maxQuantity}
          onAdjust={onAdjust}
        />
        <span className="[overflow-wrap:anywhere] text-right text-sm font-semibold tabular-nums">
          {formatPrice(subtotal(item))}
        </span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="col-start-3 row-start-1 size-11 text-muted hover:bg-transparent hover:text-error-text tablet:col-start-6"
        aria-label={t("cart.remove", {
          name: item.name,
          variant: item.categoryName,
        })}
        disabled={busy}
        onClick={onRemove}
      >
        <X size={18} aria-hidden="true" />
      </Button>
    </article>
  );
}

export default function CartContent() {
  const { t } = useTranslation();
  const { items, userId, isLoading, saving, loadError, error } =
    useSelector(selectCart);
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const viewId = useId();
  const key = JSON.stringify([viewId, user.id]);
  const checkoutState = useSelector(selectCheckout);
  const pay = useSnapPayment();
  const checkingOut = checkoutState.isLoading;
  const checkoutError = checkoutState.key === key ? checkoutState.error : null;
  useEffect(() => {
    if (checkoutError)
      toast.error(translateMessage(t, checkoutError), { id: "checkout-error" });
  }, [checkoutError, t]);

  const { phone, address } = user;
  const busy = saving || checkingOut;
  const productTotal = items.reduce((sum, item) => sum + subtotal(item), 0n);
  const maxQuantity = userId ? 2_147_483_647 : Number.MAX_SAFE_INTEGER;
  const loading = userId !== user.id || isLoading;
  const hasItems = !loading && !loadError && items.length > 0;
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const shipping = useShipping(user, items, hasItems && !saving);
  const total = shipping.rate
    ? productTotal + BigInt(shipping.rate.cost)
    : null;
  const canCheckout =
    hasItems &&
    !busy &&
    total !== null &&
    total <= 2147483647n &&
    Boolean(phone && address);

  function handleCheckout() {
    if (!canCheckout) return;
    dispatch(
      checkout({
        key,
        shipping: {
          service: shipping.rate.service,
          cost: shipping.rate.cost,
          quantity,
          total: String(total),
        },
        itemIds: items.map(({ id }) => id),
        onSuccess: pay,
      }),
    );
  }

  return (
    <section className="container pt-6 pb-10 tablet:py-12" aria-busy={busy}>
      {error && <Status tone="error">{error}</Status>}

      <div
        className={
          hasItems
            ? "grid items-start gap-8 min-[1100px]:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-12"
            : "grid"
        }
      >
        <div className="min-w-0">
          {hasItems && (
            <div
              className={`${rowGrid} border-b border-outline py-3 text-xs font-semibold uppercase tracking-wider text-muted`}
            >
              <span className="col-span-2">{t("cart.product")}</span>
              <span className="hidden tablet:block">{t("common.price")}</span>
              <span className="hidden text-center tablet:block">
                {t("common.quantity")}
              </span>
              <span className="hidden text-right tablet:block">
                {t("common.subtotal")}
              </span>
            </div>
          )}
          <TableDetailLayout
            caption={t("cart.items")}
            rows={items}
            view="card"
            showViewToggle={false}
            cardGridClassName="gap-0 divide-y divide-outline border-b border-outline lg:grid-cols-1"
            renderCard={(item) => (
              <CartItemCard
                item={item}
                busy={busy}
                maxQuantity={maxQuantity}
                onAdjust={(delta) =>
                  dispatch(
                    updateCartItem({ item, quantity: item.quantity + delta }),
                  )
                }
                onRemove={() => dispatch(deleteCartItem(item))}
              />
            )}
            loading={loading}
            loadingText={t("cart.loading")}
            error={loadError}
            onRetry={() => dispatch(getCart())}
            emptyContent={
              <Card className="grid min-h-[21rem] content-center pt-0 text-center shadow-none">
                <CardHeader>
                  <ShoppingCart
                    className="mx-auto mb-2 size-9 text-primary"
                    aria-hidden="true"
                  />
                  <CardTitle>{t("cart.empty")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mx-auto grid max-w-xs gap-2 tablet:flex tablet:max-w-none tablet:justify-center">
                    <Button asChild className="min-h-12 rounded-full">
                      <Link to={routes.product.index}>{t("home.explore")}</Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="min-h-12 rounded-full border-primary text-primary"
                    >
                      <Link to={routes.home}>{t("common.home")}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            }
          />
        </div>

        {hasItems && (
          <aside className="grid min-w-0 gap-5 rounded-panel border border-outline bg-subtle p-5 tablet:p-7">
            <h2 className="text-xl font-semibold">{t("cart.summary")}</h2>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-5 text-sm">
              <span>
                {t("common.subtotal")} (
                {t("orders.covers", { count: quantity })})
              </span>
              <span className="font-medium tabular-nums">
                {formatPrice(productTotal)}
              </span>
            </div>
            <ShippingRates shipping={shipping} user={user} />
            <div
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 border-t border-outline pt-5 font-semibold"
            >
              <span>{t("common.total")}</span>
              <span className="text-xl tabular-nums text-primary">
                {total === null ? "—" : formatPrice(total)}
              </span>
            </div>
            {total > 2147483647n && (
              <Status tone="error">{t("cart.limit")}</Status>
            )}
            <Button
              type="button"
              className="min-h-12 w-full rounded-full"
              disabled={!canCheckout}
              onClick={handleCheckout}
            >
              {checkingOut ? t("common.processing") : t("cart.pay")}{" "}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
          </aside>
        )}
      </div>
    </section>
  );
}
