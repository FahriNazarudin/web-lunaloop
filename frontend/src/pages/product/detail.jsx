import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router";
import toast from "react-hot-toast";
import { addCartItem } from "../../store/cart/actions";
import { formatPrice, formatProductPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";
import LoginDialog from "../../shared/auth/login-dialog";
import { getProductById } from "../../store/product/actions";
import { PageError } from "../not-found";
import Button from "../../components/common/button";
import { Field, FieldGroup, FieldLabel } from "../../components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "../../components/ui/native-select";
import { Separator } from "../../components/ui/separator";
import Status from "../../components/common/status";
import { coverType } from "../../shared/product/cover-type";
import ProductPhotoGallery from "../../shared/product/product-photo-gallery";
import { productVariants } from "../../shared/product/variants";

const maxQuantity = 2_147_483_647;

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
  const dispatch = useDispatch();
  const {
    session: { user, loading },
  } = useSelector((state) => state.auth);
  const accountId = user?.id;
  const admin = user?.role === "admin";
  const { userId, isLoading, saving, loadError, error } = useSelector(
    (state) => state.cart,
  );
  const fieldId = useId();
  const pendingAdd = useRef(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [result, setResult] = useState(null);
  const disabled =
    loading ||
    Boolean(
      accountId && (userId !== accountId || isLoading || saving || loadError),
    );

  useEffect(() => {
    if (!loginOpen || admin || !accountId || userId !== accountId) return;
    const action = pendingAdd.current;
    pendingAdd.current = null;
    setLoginOpen(false);
    setResult(action ? "submitted" : "error");
    if (action) dispatch(action);
  }, [accountId, admin, dispatch, loginOpen, userId]);

  function dismissLogin() {
    pendingAdd.current = null;
    setLoginOpen(false);
  }

  function submit(event) {
    event.preventDefault();
    if (disabled) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const category = categories.find(({ id }) => id === categoryId);
    const quantity = Number(data.get("quantity"));
    const valid =
      category &&
      Number.isSafeInteger(quantity) &&
      quantity >= 1 &&
      quantity <= maxQuantity;
    const action = valid
      ? addCartItem({
          data: {
            productId: product.id,
            categoryId: category.id,
            quantity,
          },
          onSuccess: () => {
            form.reset();
            setResult(null);
            toast.success("Produk ditambahkan");
            if (form.isConnected) {
              animateProductToCart(
                photoRef.current,
                form.querySelector('button[type="submit"]'),
              );
            }
          },
        })
      : null;

    if (!accountId) {
      pendingAdd.current = action;
      setResult(null);
      setLoginOpen(true);
      return;
    }

    setResult(action ? "submitted" : "error");
    if (action) dispatch(action);
  }

  if (loginOpen && admin) return <Navigate to={routes.admin.index} replace />;
  if (!categories.length) {
    return <Status tone="error">Variasi belum tersedia.</Status>;
  }

  return (
    <>
      <form
        className="grid gap-4"
        onSubmit={submit}
        onChange={() => setResult(null)}
        noValidate={!accountId}
        aria-busy={loading || isLoading || saving}
      >
        <FieldGroup className="grid grid-cols-[minmax(0,1fr)_5rem] gap-3 mobile:grid-cols-[minmax(0,1fr)_6rem]">
          <Field>
            <FieldLabel htmlFor={`${fieldId}-category`}>Variasi</FieldLabel>
            <NativeSelect
              id={`${fieldId}-category`}
              name="category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              required
              disabled={disabled}
            >
              <NativeSelectOption value="" disabled>
                Pilih variasi
              </NativeSelectOption>
              {categories.map(({ id, name }) => (
                <NativeSelectOption key={id} value={id}>
                  {name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${fieldId}-quantity`}>Jumlah</FieldLabel>
            <Input
              id={`${fieldId}-quantity`}
              className="min-h-11 bg-paper md:text-base"
              name="quantity"
              type="number"
              min="1"
              max={maxQuantity}
              step="1"
              defaultValue="1"
              required
              disabled={disabled}
            />
          </Field>
        </FieldGroup>
        <Button className="!w-full min-h-12" type="submit" disabled={disabled}>
          <ShoppingCart size={18} aria-hidden="true" />
          {result === "submitted" && saving
            ? "Menambahkan…"
            : "Masukkan ke keranjang"}
        </Button>
        {result === "submitted" && error ? (
          <Status tone="error">{error}</Status>
        ) : loadError ? (
          <Status tone="error">
            {loadError}{" "}
            <Link
              className="font-semibold underline underline-offset-4"
              to={routes.cart}
            >
              Buka keranjang
            </Link>
          </Status>
        ) : null}
        {result === "error" ? (
          <Status tone="error">
            Pilih variasi dan masukkan jumlah yang valid.
          </Status>
        ) : null}
      </form>
      {loginOpen && !accountId ? (
        <LoginDialog onDismiss={dismissLogin} />
      ) : null}
    </>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const viewId = useId();
  const key = JSON.stringify([viewId, id]);
  const dispatch = useDispatch();
  const { productById } = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(getProductById({ id, key, includeCategories: true }));
  }, [dispatch, id, key]);

  if (productById.key !== key || productById.isLoading)
    return (
      <div className="px-6  pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
        <Status>Memuat produk…</Status>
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
  const photoRef = useRef(null);
  const [categoryId, setCategoryId] = useState(
    categories.length === 1 ? categories[0].id : "",
  );
  const selected = categories.find(({ id }) => id === categoryId);
  const price = selected
    ? formatPrice(product.variantPrices?.[selected.name] ?? product.price)
    : formatProductPrice(product);
  const type = coverType(product.name);
  return (
    <section
      className="shop-theme mx-auto w-full max-w-screen-2xl px-4 pb-12 pt-4 sm:px-6 tablet:py-10 lg:px-10"
      aria-labelledby="product-title"
    >
      <nav
        aria-label="Jejak navigasi"
        className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 break-anywhere text-sm text-muted tablet:mb-7"
      >
        <Link
          to={routes.product.index}
          className="inline-flex min-h-11 items-center gap-2 font-medium text-ink hover:underline hover:underline-offset-4"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Koleksi
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
        <ProductPhotoGallery product={product} photoRef={photoRef} />
        <div className="flex min-w-0 flex-col gap-5 rounded-3xl border border-outline bg-paper p-5 sm:p-7 lg:sticky lg:top-20">
          <div className="grid gap-3">
            {type ? (
              <p className="w-fit rounded-control bg-tinted-surface px-2.5 py-1 text-xs font-semibold text-ink">
                {type}
              </p>
            ) : null}
            <h1
              id="product-title"
              className="break-anywhere text-4xl font-medium leading-tight tracking-tight tablet:text-5xl lg:text-6xl"
            >
              {product.name}
            </h1>
            <p
              className="text-2xl font-medium tabular-nums text-ink"
              aria-live="polite"
            >
              {price}
            </p>
          </div>
          <div className="rounded-2xl bg-tinted-surface p-4 sm:p-5">
            <AddToCartForm
              key={product.id}
              product={product}
              categories={categories}
              categoryId={categoryId}
              setCategoryId={setCategoryId}
              photoRef={photoRef}
            />
          </div>
          <Separator />
          <div className="grid gap-2">
            <h2 className="font-semibold text-ink">Deskripsi produk</h2>
            <p className="break-anywhere whitespace-pre-wrap leading-relaxed text-muted">
              {product.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
