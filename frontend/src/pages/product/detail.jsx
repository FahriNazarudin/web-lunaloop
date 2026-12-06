import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useParams } from "react-router";
import { addCartItem } from "../../store/cart/actions";
import { formatPrice } from "../../utils/format-idr";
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

const maxQuantity = 2_147_483_647;

function AddToCartForm({ product, categories }) {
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
  const defaultCategory = categories.length === 1 ? categories[0].id : "";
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
    const category = categories.find(({ id }) => id === data.get("category"));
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
            name: product.name,
            price: product.price,
            categoryId: category.id,
            categoryName: category.name,
            quantity,
          },
          onSuccess: () => {
            form.reset();
            setResult("success");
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
    return <Status tone="error">Kategori belum tersedia.</Status>;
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
            <FieldLabel htmlFor={`${fieldId}-category`}>Kategori</FieldLabel>
            <NativeSelect
              id={`${fieldId}-category`}
              name="category"
              defaultValue={defaultCategory}
              required
              disabled={disabled}
            >
              <NativeSelectOption value="" disabled>
                Pilih kategori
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
        ) : loadError && result !== "success" ? (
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
            Pilih kategori dan masukkan jumlah yang valid.
          </Status>
        ) : null}
        {result === "success" ? (
          <Status tone="success">
            Produk ditambahkan.{" "}
            <Link
              className="font-semibold underline underline-offset-4"
              to={routes.cart}
            >
              Lihat keranjang
            </Link>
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
      <div className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
        <Status>Memuat produk…</Status>
      </div>
    );
  if (productById.error) return <PageError error={productById.error} />;
  const { product, categories } = productById.data;
  const type = coverType(product.name);
  return (
    <section
      className="page-shell shop-theme pb-12 pt-6 tablet:pb-16 tablet:pt-10 lg:pb-20"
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
      <div className="grid items-start gap-7 tablet:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] tablet:gap-8 lg:gap-14">
        <div className="product-photo product-detail-photo relative aspect-square min-w-0 rounded-panel border border-outline bg-photo-surface">
          <img
            src={product.imageUri}
            alt={product.name}
            width="850"
            height="850"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-6 tablet:py-3">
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
            <p className="text-2xl font-semibold text-ink">
              {formatPrice(product.price)}
            </p>
          </div>
          <div className="rounded-panel border border-outline bg-surface p-4 tablet:p-5 lg:p-6">
            <AddToCartForm
              key={product.id}
              product={product}
              categories={categories}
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
