import { statusClasses } from "../../components/common/status";
import { useEffect, useId, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router";
import AdminHeading from "./admin-heading";
import { Check, Funnel, Plus, RotateCcw } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteProduct,
  getProduct,
  getProductById,
  reactivateProduct,
} from "../../store/action";
import Modal from "../../components/common/modal";
import TableDetailLayout from "@/components/common/table-detail-layout";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import ProductForm from "../../shared/product/product-form";
import { productVariants } from "../../shared/product/variants";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";

const pageSize = 10;

const statusOptions = [
  { value: undefined, label: "Semua" },
  { value: true, label: "Aktif" },
  { value: false, label: "Nonaktif" },
];

function ProductStatusFilter({ active, onChange }) {
  const selected = statusOptions.find((option) => option.value === active);
  const label = `Filter status produk: ${selected.label}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant={active === undefined ? "outline" : "default"}
          size="icon"
          className="size-12 shrink-0 rounded-full"
          aria-label={label}
          title={label}
        >
          <Funnel size={18} aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" aria-label="Status produk">
        {statusOptions.map(({ value, label }) => (
          <DropdownMenuItem
            key={label}
            role="menuitemradio"
            aria-checked={active === value}
            className="justify-between"
            onSelect={() => onChange(value)}
          >
            {label}
            {active === value && <Check size={16} aria-hidden="true" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProductRecord({ id, children }) {
  const dispatch = useDispatch();
  const viewId = useId();
  const { productById } = useSelector((state) => state.product);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([viewId, id, attempt]);

  useEffect(() => {
    dispatch(getProductById({ id, key }));
  }, [dispatch, id, key]);

  const current = productById.key === key;
  const error = current && productById.error?.message;
  const product = current && productById.data?.product;
  if (error)
    return (
      <>
        <p className={statusClasses("error")} role="alert">
          {error}
        </p>
        <Button
          variant="outline"
          className="min-h-11"
          type="button"
          onClick={() => {
            setAttempt((current) => current + 1);
          }}
        >
          Coba lagi
        </Button>
      </>
    );
  if (!product) return <p role="status">Memuat produk…</p>;
  return children(product);
}

function ProductStatus({ status }) {
  const active = status === "active";

  return (
    <Badge
      variant="secondary"
      className={active ? "bg-success-surface text-success-text" : "text-muted"}
    >
      {active ? "Aktif" : "Nonaktif"}
    </Badge>
  );
}

function formatVariantPrice(product, name) {
  return formatPrice(product.variantPrices?.[name] ?? product.price);
}

const columns = [
  {
    key: "name",
    header: "Nama produk",
    rowHeader: true,
    cellClassName: "min-w-32 break-anywhere",
    render: (product) => (
      <Link
        to={encodeURIComponent(product.id)}
        className="flex items-center gap-3 underline-offset-4 hover:text-primary hover:underline"
      >
        {product.imageUri ? (
          <img
            src={product.imageUri}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-10 shrink-0 rounded-lg bg-photo-surface object-contain"
          />
        ) : null}
        <span>{product.name}</span>
      </Link>
    ),
  },
  {
    key: "price",
    header: "Harga",
    columns: productVariants.map((name) => ({
      key: name,
      header: name,
      cellClassName: "whitespace-nowrap text-center tabular-nums",
      render: (product) => formatVariantPrice(product, name),
    })),
  },
  {
    key: "status",
    header: "Status",
    render: (product) => <ProductStatus status={product.status} />,
  },
];

function productDeleteAction(product) {
  return product.status === "active"
    ? { label: "Nonaktifkan" }
    : { label: "Aktifkan kembali", icon: RotateCcw, destructive: false };
}

function ProductDetails({ product, chooseAction }) {
  const [photo, setPhoto] = useState(0);
  const images = product.images ?? [];
  const image = images[photo]?.imageUri ?? product.imageUri;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2 xl:gap-10">
      {image && (
        <div className="min-w-0">
          <img
            src={image}
            alt={product.name}
            className="aspect-square max-h-[32rem] w-full rounded-panel bg-photo-surface object-contain"
          />
          {images.length > 1 && (
            <div
              className="mt-3 flex flex-wrap gap-2"
              role="group"
              aria-label="Foto produk"
            >
              {images.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Foto ${index + 1}`}
                  aria-pressed={index === photo}
                  className="size-14 rounded-lg border border-outline bg-photo-surface p-1 aria-pressed:border-control-line"
                  onClick={() => setPhoto(index)}
                >
                  <img
                    src={item.imageUri}
                    alt=""
                    className="size-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="break-anywhere text-base font-semibold">
            {product.name}
          </h2>
          <ProductStatus status={product.status} />
        </div>
        <p className="mt-3 break-anywhere whitespace-pre-wrap leading-relaxed text-muted">
          {product.description}
        </p>
        <h3 className="mt-6 font-semibold">Harga per varian</h3>
        <dl className="admin-panel mt-2 divide-y divide-outline">
          {productVariants.map((name) => (
            <div
              key={name}
              className="flex flex-wrap justify-between gap-2 px-4 py-3"
            >
              <dt className="text-muted">{name}</dt>
              <dd className="font-semibold tabular-nums">
                {formatVariantPrice(product, name)}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            className="min-h-11"
            onClick={() => chooseAction(product, "edit")}
          >
            Ubah produk
          </Button>
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() =>
              chooseAction(
                product,
                product.status === "active" ? "delete" : "reactivate",
              )
            }
          >
            {productDeleteAction(product).label}
          </Button>
        </div>
      </section>
    </div>
  );
}

export default function AdminProductsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ page: 1, keyword: "" });
  const [revision, setRevision] = useState(0);
  const dispatch = useDispatch();
  const viewId = useId();
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const { productList } = useSelector((state) => state.product);
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const keyword = search.trim();
  const searchPending = keyword !== filters.keyword;
  const { page, keyword: debouncedKeyword, active } = filters;
  const key = JSON.stringify([
    viewId,
    page,
    debouncedKeyword,
    active,
    revision,
  ]);
  const loading = productList.key !== key || productList.isLoading;
  const { products = [], hasMore = false } = loading
    ? {}
    : (productList.data ?? {});
  const error = !loading && productList.error?.message;
  const role = user?.role;

  useEffect(() => {
    if (id || !searchPending) return;
    const timer = setTimeout(() => {
      setFilters((current) => ({ ...current, page: 1, keyword }));
    }, 350);
    return () => clearTimeout(timer);
  }, [id, keyword, searchPending]);

  useEffect(() => {
    if (!id && role === "admin") {
      dispatch(
        getProduct({
          key,
          filter: {
            page,
            page_size: pageSize,
            keyword: debouncedKeyword,
            is_active: active,
          },
        }),
      );
    }
  }, [dispatch, key, role, page, debouncedKeyword, active, id]);

  useEffect(() => {
    setAction(null);
  }, [id]);

  function refresh(page = filters.page) {
    setFilters((current) => ({ ...current, page }));
    setRevision((current) => current + 1);
  }

  function saved(message, page) {
    setAction(null);
    toast.success(message);
    refresh(page);
  }

  function changeStatus() {
    if (busy) return;
    const { product, type } = action;
    const deleting = type === "delete";
    const change = deleting ? deleteProduct : reactivateProduct;
    setBusy(true);
    setActionError("");
    dispatch(
      change({
        id: product.id,
        onSuccess: () => {
          setBusy(false);
          saved(
            deleting ? "Produk dinonaktifkan." : "Produk diaktifkan kembali.",
          );
        },
        onError: (failure) => {
          setBusy(false);
          setActionError(failure.message);
        },
      }),
    );
  }

  function chooseAction(product, type) {
    setActionError("");
    setAction({ product, type });
  }

  const deleting = action?.type === "delete";

  function dismissAction() {
    setAction(null);
  }

  function renderEditor(product) {
    return (
      <ProductForm
        initialProduct={product}
        onPending={setBusy}
        onSaved={() => saved("Perubahan produk disimpan.", id ? page : 1)}
        onCancel={dismissAction}
      />
    );
  }

  return (
    <>
      {id ? (
        <>
          <AdminHeading
            to={routes.admin.products}
            parent="Produk"
            title="Detail produk"
          />
          <ProductRecord key={JSON.stringify([id, revision])} id={id}>
            {(product) => (
              <ProductDetails product={product} chooseAction={chooseAction} />
            )}
          </ProductRecord>
        </>
      ) : (
        <>
          <AdminHeading title="Produk" />
          <TableDetailLayout
            mobileCards
            caption="Daftar produk"
            columns={columns}
            rows={products}
            propsLeft={
              <Link
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover"
                to={routes.admin.addProduct}
              >
                <Plus size={18} aria-hidden="true" />
                Tambah produk
              </Link>
            }
            searchProps={{ value: search, onChange: setSearch }}
            propsRight={
              <ProductStatusFilter
                active={active}
                onChange={(active) =>
                  setFilters((current) => ({ ...current, page: 1, active }))
                }
              />
            }
            loading={loading}
            loadingText="Memuat produk…"
            error={error}
            onRetry={() => refresh()}
            emptyText={
              debouncedKeyword
                ? "Produk yang kamu cari belum ditemukan."
                : "Belum ada produk."
            }
            pagination={{
              page,
              hasMore,
              disabled: searchPending,
              onPageChange: (nextPage) => {
                setFilters((current) => ({ ...current, page: nextPage }));
              },
            }}
            handleView={(product) => navigate(encodeURIComponent(product.id))}
            handleEdit={(product) => chooseAction(product, "edit")}
            handleDelete={(product) =>
              chooseAction(
                product,
                product.status === "active" ? "delete" : "reactivate",
              )
            }
            deleteAction={productDeleteAction}
          />
        </>
      )}
      {action?.type === "edit" ? (
        <Modal
          key="edit"
          title="Ubah produk"
          className="max-w-[47.5rem]"
          busy={busy}
          onDismiss={dismissAction}
        >
          {id ? (
            renderEditor(action.product)
          ) : (
            <ProductRecord id={action.product.id}>{renderEditor}</ProductRecord>
          )}
        </Modal>
      ) : action ? (
        <Modal
          key={action.type}
          title={deleting ? "Nonaktifkan produk?" : "Aktifkan kembali produk?"}
          description={
            deleting
              ? `“${action.product.name}” akan disembunyikan dari katalog.`
              : `“${action.product.name}” akan tampil kembali di katalog.`
          }
          busy={busy}
          onDismiss={dismissAction}
        >
          {actionError ? (
            <p className={statusClasses("error")} role="alert">
              {actionError}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2 border-t border-outline pt-4">
            <Button
              variant="outline"
              className="min-h-11"
              type="button"
              disabled={busy}
              onClick={dismissAction}
            >
              Batal
            </Button>
            <Button
              variant={deleting ? "destructive" : "default"}
              className="min-h-11"
              type="button"
              disabled={busy}
              onClick={changeStatus}
            >
              {busy
                ? "Menyimpan…"
                : deleting
                  ? "Nonaktifkan"
                  : "Aktifkan kembali"}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
