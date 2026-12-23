import PageBanner from "../../components/common/page-banner";
import { statusClasses } from "../../components/common/status";
import { useEffect, useId, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router";
import { Plus, RotateCcw } from "lucide-react";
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
import ProductForm from "../../shared/product/product-form";
import { productVariants } from "../../shared/product/variants";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";

const pageSize = 10;

function EditProduct({ id, onSaved, onPending, onCancel }) {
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
  return (
    <ProductForm
      initialProduct={product}
      onSaved={onSaved}
      onPending={onPending}
      onCancel={onCancel}
    />
  );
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
      <div className="flex items-center gap-3">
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
      </div>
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

export default function AdminProductsPage() {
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
    if (!searchPending) return;
    const timer = setTimeout(() => {
      setFilters((current) => ({ ...current, page: 1, keyword }));
    }, 350);
    return () => clearTimeout(timer);
  }, [keyword, searchPending]);

  useEffect(() => {
    if (role === "admin") {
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
  }, [dispatch, key, role, page, debouncedKeyword, active]);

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

  return (
    <>
      <PageBanner title="Daftar Produk">
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          to={routes.admin.addProduct}
        >
          <Plus size={18} aria-hidden="true" />
          Tambah produk
        </Link>
      </PageBanner>
      <div
        className="mb-4 flex flex-wrap gap-2"
        aria-label="Status produk"
        role="group"
      >
        {[
          [undefined, "Semua"],
          [true, "Aktif"],
          [false, "Nonaktif"],
        ].map(([value, label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === value}
            className="shop-quiet-pill aria-pressed:border-control-line aria-pressed:bg-primary aria-pressed:text-on-primary"
            onClick={() =>
              setFilters((current) => ({ ...current, page: 1, active: value }))
            }
          >
            {label}
          </button>
        ))}
      </div>
      <TableDetailLayout
        mobileCards
        caption="Daftar produk"
        columns={columns}
        rows={products}
        searchProps={{ value: search, onChange: setSearch }}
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
        handleView={(product) => chooseAction(product, "view")}
        handleEdit={(product) => chooseAction(product, "edit")}
        handleDelete={(product) =>
          chooseAction(
            product,
            product.status === "active" ? "delete" : "reactivate",
          )
        }
        deleteAction={productDeleteAction}
      />
      {action?.type === "view" ? (
        <Modal
          key="view"
          title={action.product.name}
          className="max-w-[47.5rem]"
          onDismiss={dismissAction}
        >
          <div className="grid gap-4">
            {action.product.imageUri && (
              <img
                src={action.product.imageUri}
                alt={action.product.name}
                className="max-h-64 w-full rounded-xl bg-photo-surface object-contain"
              />
            )}
            <div>
              <ProductStatus status={action.product.status} />
            </div>
            <dl className="grid grid-cols-[repeat(auto-fit,minmax(7rem,1fr))] gap-3 text-sm">
              {productVariants.map((name) => (
                <div key={name} className="rounded-xl bg-tinted-surface p-3">
                  <dt className="text-muted">{name}</dt>
                  <dd className="font-semibold tabular-nums">
                    {formatVariantPrice(action.product, name)}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="break-anywhere whitespace-pre-wrap text-sm text-muted">
              {action.product.description}
            </p>
            <div className="flex flex-wrap justify-end gap-2 border-t border-outline pt-4">
              <Button
                variant="outline"
                onClick={() =>
                  chooseAction(
                    action.product,
                    action.product.status === "active"
                      ? "delete"
                      : "reactivate",
                  )
                }
              >
                {productDeleteAction(action.product).label}
              </Button>
              <Button onClick={() => chooseAction(action.product, "edit")}>
                Ubah produk
              </Button>
            </div>
          </div>
        </Modal>
      ) : action?.type === "edit" ? (
        <Modal
          key="edit"
          title="Ubah produk"
          className="max-w-[47.5rem]"
          busy={busy}
          onDismiss={dismissAction}
        >
          <EditProduct
            id={action.product.id}
            onPending={setBusy}
            onSaved={() => saved("Perubahan produk disimpan.", 1)}
            onCancel={dismissAction}
          />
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
