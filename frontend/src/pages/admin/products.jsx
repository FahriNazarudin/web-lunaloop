import { statusClasses } from "../../components/common/status";
import { useEffect, useId, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router";
import {
  Ellipsis,
  EllipsisVertical,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteProduct,
  getProduct,
  getProductById,
  reactivateProduct,
} from "../../store/action";
import Modal from "../../components/common/modal";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import { Input } from "../../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import ProductForm from "../../shared/product/product-form";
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

function ProductActions({ product, onSelect }) {
  const trigger = useRef(null);
  const selectedAction = useRef(null);

  function openSelectedAction(event) {
    const type = selectedAction.current;
    if (!type) return;

    selectedAction.current = null;
    event.preventDefault();
    trigger.current?.focus();
    onSelect(product, type);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          ref={trigger}
          type="button"
          variant="outline"
          size="icon"
          className="size-7 border-none"
          aria-label={`Aksi untuk ${product.name}`}
        >
          <EllipsisVertical size={18} aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={openSelectedAction}>
        <DropdownMenuItem
          onSelect={() => {
            selectedAction.current = "edit";
          }}
        >
          <Pencil className="shrink-0" size={17} aria-hidden="true" /> Ubah
        </DropdownMenuItem>
        {product.status === "active" ? (
          <DropdownMenuItem
            className="text-error-text focus:bg-error-surface"
            onSelect={() => {
              selectedAction.current = "delete";
            }}
          >
            <Trash2 className="shrink-0" size={17} aria-hidden="true" />{" "}
            Nonaktifkan
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            onSelect={() => {
              selectedAction.current = "reactivate";
            }}
          >
            <RotateCcw className="shrink-0" size={17} aria-hidden="true" />{" "}
            Aktifkan kembali
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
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
  const { page, keyword: debouncedKeyword } = filters;
  const key = JSON.stringify([viewId, page, debouncedKeyword, revision]);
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
          filter: { page, page_size: pageSize, keyword: debouncedKeyword },
        })
      );
    }
  }, [dispatch, key, role, page, debouncedKeyword]);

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
            deleting ? "Produk dinonaktifkan." : "Produk diaktifkan kembali."
          );
        },
        onError: (failure) => {
          setBusy(false);
          setActionError(failure.message);
        },
      })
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
    <section>
      <div className="admin-heading mb-6 flex flex-wrap items-center justify-end gap-x-4 gap-y-3 ">
        <h1 className="me-auto basis-full mobile:basis-auto">Produk</h1>
        <div className="flex min-w-0 max-w-full items-center justify-end gap-2">
          <label
            className={`group relative block w-[120px] min-w-0 ${
              search ? "" : "max-w-11 focus-within:max-w-none"
            }`}
          >
            {!search && (
              <Search
                className="pointer-events-none absolute inset-0 m-auto text-muted group-focus-within:invisible"
                size={19}
                aria-hidden="true"
              />
            )}
            <span className="sr-only">Cari produk</span>
            <Input
              className="h-11 min-w-0 rounded-none border-0 border-b border-transparent shadow-none transition-none focus:border-b-primary focus:outline-none focus-visible:ring-0 md:text-base"
              type="search"
              maxLength={120}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <Button
            asChild
            className="h-11 shrink-0 whitespace-nowrap rounded-2xl"
          >
            <Link to={routes.admin.addProduct}>Tambah produk</Link>
          </Button>
        </div>
      </div>

      <Card>
        {loading ? (
          <p className="border-t border-outline p-4" role="status">
            Memuat produk…
          </p>
        ) : error ? (
          <div className="border-t border-outline p-4">
            <p className={statusClasses("error")} role="alert">
              {error}
            </p>
            <Button
              variant="outline"
              className="min-h-11"
              type="button"
              onClick={() => refresh()}
            >
              Coba lagi
            </Button>
          </div>
        ) : products.length ? (
          <Table aria-label="Daftar produk">
            <TableHeader className="border-t bg-paper">
              <TableRow>
                <TableHead scope="col" className="ps-4">
                  Nama produk
                </TableHead>
                <TableHead scope="col">Harga</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col" className="text-right pe-4">
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id} className="last:border-0">
                  <TableHead
                    scope="row"
                    className="break-anywhere py-2 ps-4 font-semibold text-ink"
                  >
                    {product.name}
                  </TableHead>
                  <TableCell className="whitespace-nowrap">
                    {formatPrice(product.price)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        product.status === "active"
                          ? "bg-success-surface text-success-text"
                          : "text-muted"
                      }
                    >
                      {product.status === "active" ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right p-4">
                    <ProductActions product={product} onSelect={chooseAction} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="border-t border-outline p-4">
            {filters.keyword
              ? "Produk yang kamu cari belum ditemukan."
              : "Belum ada produk."}
          </p>
        )}
        {!error && (page > 1 || products.length > 0) ? (
          <nav
            className="flex flex-wrap items-center justify-end gap-2 border-t border-outline px-4 py-2 text-sm sm:gap-x-4"
            aria-label="Halaman produk admin"
          >
            <Button
              className="min-h-11 px-2 sm:px-4 border-none "
              variant="outline"
              type="button"
              size="sm"
              disabled={loading || searchPending || page === 1}
              onClick={() => refresh(page - 1)}
            >
              Sebelumnya
            </Button>
            <span aria-current="page"> {page}</span>
            <Button
              className="min-h-11 px-2 sm:px-4 border-none"
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || searchPending || !hasMore}
              onClick={() => refresh(page + 1)}
            >
              Berikutnya
            </Button>
          </nav>
        ) : null}
      </Card>
      {action?.type === "edit" ? (
        <Modal
          key="edit"
          title="Ubah produk"
          className="max-w-lg"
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
    </section>
  );
}
