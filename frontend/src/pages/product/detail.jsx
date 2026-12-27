import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import { useEffect, useId, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { selectSession } from "@/store/auth/selector";
import { selectCart } from "@/store/cart/selector";
import { selectProductById } from "@/store/product/selector";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import { addCartItem, getProductById } from "@/store/actions";
import { formatPrice, formatProductPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";
import LoginDialog from "../../shared/auth/login-dialog";
import { PageError } from "../not-found";
import { Button } from "../../components/ui/button";
import { Field, FieldLabel } from "../../components/ui/field";
import { Input } from "@/components/ui/input";
import Status from "../../components/common/status";
import { coverType } from "../../shared/product/cover-type";
import ProductPhotoGallery from "../../shared/product/product-photo-gallery";
import { productVariants } from "../../shared/product/variants";

const maxQuantity = 2_147_483_647;
const quantityButton = "size-11 shrink-0 rounded-full";

function animateProductToCart(photo, submitButton) {
  const cartIcon = document.querySelector("[data-cart-animation-target]");
  if (
    !photo ||
    !cartIcon ||
    !photo.animate ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;

  const target = cartIcon.getBoundingClientRect();
  const image = photo.getBoundingClientRect();
  const visibleTop = Math.max(image.top, target.bottom + 8);
  const visibleBottom = Math.min(image.bottom, window.innerHeight);
  const origin =
    visibleBottom - visibleTop >= 32
      ? image
      : submitButton?.getBoundingClientRect();
  if (!origin) return;

  const startX = origin.left + origin.width / 2;
  const startY =
    origin === image
      ? (visibleTop + visibleBottom) / 2
      : origin.top + origin.height / 2;
  const x = target.left + target.width / 2 - startX;
  const y = target.top + target.height / 2 - startY;

  const thumbnail = new Image();
  thumbnail.src = photo.currentSrc || photo.src;
  thumbnail.alt = "";
  thumbnail.className =
    "pointer-events-none fixed z-50 size-20 rounded-xl border border-outline bg-paper object-contain p-1 shadow-lg";
  thumbnail.style.left = `${startX}px`;
  thumbnail.style.top = `${startY}px`;
  document.body.append(thumbnail);

  const animation = thumbnail.animate(
    [
      {
        transform: "translate(-50%, -50%) translate(0px, 0px) scale(1)",
        opacity: 1,
      },
      {
        transform: `translate(-50%, -50%) translate(${x * 0.52}px, ${y * 0.52 - 28}px) scale(0.65)`,
        opacity: 1,
        offset: 0.55,
      },
      {
        transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(0.12)`,
        opacity: 0,
      },
    ],
    {
      duration: 620,
      easing: "cubic-bezier(0.2, 0.65, 0.3, 1)",
      fill: "forwards",
    },
  );
  animation.onfinish = animation.oncancel = () => thumbnail.remove();
}

function AddToCartForm({
  product,
  categories,
  categoryId,
  setCategoryId,
  photoRef,
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector(selectSession);
  const accountId = user?.id;
  const admin = user?.role === "admin";
  const { userId, isLoading, saving, loadError, error } =
    useSelector(selectCart);
  const fieldId = useId();
  const pendingAdd = useRef(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const disabled =
    admin ||
    loading ||
    Boolean(
      accountId && (userId !== accountId || isLoading || saving || loadError),
    );

  useEffect(() => {
    if (!loginOpen || admin || !accountId || userId !== accountId) return;
    const pending = pendingAdd.current;
    pendingAdd.current = null;
    setLoginOpen(false);
    setResult(pending?.intent ?? "error");
    if (pending) dispatch(pending.action);
  }, [accountId, admin, dispatch, loginOpen, userId]);

  function dismissLogin() {
    pendingAdd.current = null;
    setLoginOpen(false);
  }

  function submit(event) {
    event.preventDefault();
    if (disabled) return;
    const form = event.currentTarget;
    const submitButton = event.nativeEvent.submitter;
    const intent = submitButton?.value === "buy" ? "buy" : "add";
    const category = categories.find(({ id }) => id === categoryId);
    const count = Number(quantity);
    const valid =
      category &&
      Number.isSafeInteger(count) &&
      count >= 1 &&
      count <= maxQuantity;
    const action = valid
      ? addCartItem({
          data: {
            productId: product.id,
            categoryId: category.id,
            quantity: count,
          },
          onSuccess: () => {
            if (!form.isConnected) return;
            if (intent === "buy") {
              navigate(routes.cart, {
                state: { productId: product.id, categoryId: category.id },
              });
              return;
            }
            setQuantity("1");
            setResult(null);
            toast.success(t("products.added"));
            animateProductToCart(photoRef.current, submitButton);
          },
        })
      : null;

    if (!action) {
      setResult("error");
      return;
    }

    if (!accountId) {
      pendingAdd.current = { action, intent };
      setResult(null);
      setLoginOpen(true);
      return;
    }

    setResult(intent);
    dispatch(action);
  }

  function adjustQuantity(step) {
    const current = Number(quantity);
    const count = Number.isSafeInteger(current) ? current : 1;
    setQuantity(String(Math.min(maxQuantity, Math.max(1, count + step))));
    setResult(null);
  }

  if (loginOpen && admin) return <Navigate to={routes.admin.index} replace />;
  if (!categories.length) {
    return <Status tone="error">{t("products.noVariant")}</Status>;
  }

  return (
    <>
      <form
        className="grid gap-6"
        onSubmit={submit}
        onChange={() => setResult(null)}
        noValidate={!accountId}
        aria-busy={loading || isLoading || saving}
      >
        <fieldset className="min-w-0" disabled={disabled}>
          <legend className="mb-2 text-sm font-medium">
            {t("products.choose")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {categories.map(({ id, name }) => (
              <label key={id} className="relative">
                <input
                  className="peer sr-only"
                  type="radio"
                  name="category"
                  value={id}
                  checked={categoryId === id}
                  onChange={() => setCategoryId(id)}
                  required
                />
                <span className="inline-flex min-h-11 cursor-pointer items-center text-primary rounded-3xl border border-outline px-4 text-sm font-semibold peer-checked:border-control-line peer-checked:bg-tinted-surface peer-checked:text-primary  peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:cursor-default peer-disabled:opacity-60">
                  {name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <Field>
          <FieldLabel htmlFor={`${fieldId}-quantity`}>
            {t("common.quantity")}
          </FieldLabel>
          <div className="flex min-h-[54px] w-fit items-center rounded-full border border-outline px-1">
            <Button
              type="button"
              size="icon"
              className={quantityButton}
              aria-label={t("products.decrease")}
              disabled={disabled || Number(quantity) <= 1}
              onClick={() => adjustQuantity(-1)}
            >
              <Minus aria-hidden="true" />
            </Button>
            <Input
              id={`${fieldId}-quantity`}
              className="h-11 w-16 appearance-none border-0 bg-paper px-1 text-center text-sm font-semibold tabular-nums shadow-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              name="quantity"
              type="number"
              min="1"
              max={maxQuantity}
              step="1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              required
              disabled={disabled}
            />
            <Button
              type="button"
              size="icon"
              className={quantityButton}
              aria-label={t("products.increase")}
              disabled={disabled || Number(quantity) >= maxQuantity}
              onClick={() => adjustQuantity(1)}
            >
              <Plus aria-hidden="true" />
            </Button>
          </div>
        </Field>
        <div className="grid gap-2">
          <Button
            className="min-h-12 whitespace-normal rounded-full font-semibold"
            type="submit"
            value="buy"
            disabled={disabled}
          >
            {result === "buy" && saving
              ? t("common.processing")
              : t("products.buy")}
          </Button>
          <Button
            className="min-h-12 whitespace-normal rounded-full border-primary font-semibold text-primary"
            type="submit"
            variant="outline"
            value="add"
            disabled={disabled}
          >
            {result === "add" && saving
              ? t("products.adding")
              : t("products.toCart")}
          </Button>
        </div>
        {!admin && (result === "add" || result === "buy") && error ? (
          <Status tone="error">{error}</Status>
        ) : !admin && loadError ? (
          <Status tone="error">
            {translateMessage(t, loadError)}{" "}
            <Link
              className="font-semibold underline underline-offset-4"
              to={routes.cart}
            >
              {t("products.openCart")}
            </Link>
          </Status>
        ) : null}
        {result === "error" ? (
          <Status tone="error">{t("products.invalid")}</Status>
        ) : null}
      </form>
      {loginOpen && !accountId ? (
        <LoginDialog onDismiss={dismissLogin} />
      ) : null}
    </>
  );
}

export default function ProductDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const viewId = useId();
  const key = JSON.stringify([viewId, id]);
  const dispatch = useDispatch();
  const productById = useSelector(selectProductById);

  useEffect(() => {
    dispatch(getProductById({ id, key, includeCategories: true }));
  }, [dispatch, id, key]);

  if (productById.key !== key || productById.isLoading)
    return (
      <div className="px-6  pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
        <Status>{t("products.loading")}</Status>
      </div>
    );
  if (productById.error) return <PageError error={productById.error} />;
  const { product, categories } = productById.data;
  const variants = productVariants.flatMap((name) =>
    categories.filter((category) => category.name === name),
  );
  return (
    <ProductDetails key={product.id} product={product} categories={variants} />
  );
}

function ProductDetails({ product, categories }) {
  const { t } = useTranslation();
  const photoRef = useRef(null);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const selected = categories.find(({ id }) => id === categoryId);
  const price = selected
    ? formatPrice(product.variantPrices?.[selected.name] ?? product.price)
    : formatProductPrice(product, t);
  const type = coverType(product.name, t);
  return (
    <section
      className="container pt-4 pb-10 tablet:pt-8 tablet:pb-12"
      aria-labelledby="product-title"
    >
      <nav
        aria-label={t("common.breadcrumb")}
        className="mb-6 flex flex-wrap items-center gap-x-1 gap-y-1 [overflow-wrap:anywhere] text-sm text-muted"
      >
        <Link
          to={routes.product.index}
          className="inline-flex min-h-6 items-center font-medium underline underline-offset-2"
        >
          {t("nav.collection")}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="grid items-start gap-6 tablet:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] tablet:gap-8">
        <ProductPhotoGallery product={product} photoRef={photoRef} />
        <div className="grid min-w-0 gap-6 rounded-panel border border-outline p-4 tablet:p-8">
          <div className="grid gap-1.5">
            {type || selected ? (
              <p className="text-xs font-medium text-primary">
                {[type, selected?.name].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            <h1
              id="product-title"
              className="text-heading text-primary [overflow-wrap:anywhere]"
            >
              {product.name}
            </h1>
            <p
              className="[overflow-wrap:anywhere] text-xl font-semibold tabular-nums text-primary"
              aria-live="polite"
            >
              {price}
            </p>
          </div>
          <p className="[overflow-wrap:anywhere] whitespace-pre-wrap text-sm leading-relaxed text-muted">
            {product.description}
          </p>
          <AddToCartForm
            product={product}
            categories={categories}
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            photoRef={photoRef}
          />
        </div>
      </div>
    </section>
  );
}
