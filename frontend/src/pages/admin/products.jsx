import { useEffect, useId, useState } from "react";
import { Link } from "react-router";
import {
  Ellipsis,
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
import ProductForm from "../../shared/product/product-form";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";

const pageSize = 10;

function EditProduct({ id, onSaved, onPending }) {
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
        <p className="message message-error" role="alert">
          {error}
        </p>
        <button
          className="admin-button"
          type="button"
          onClick={() => {
            setAttempt((current) => current + 1);
          }}
        >
          Coba lagi
        </button>
      </>
    );
  if (!product) return <p role="status">Memuat produk…</p>;
  return (
    <ProductForm
      initialProduct={product}
      onSaved={onSaved}
      onPending={onPending}
    />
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
  const [notice, setNotice] = useState("");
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
        }),
      );
    }
  }, [dispatch, key, role, page, debouncedKeyword]);

  function refresh(page = filters.page) {
    setFilters((current) => ({ ...current, page }));
    setRevision((current) => current + 1);
  }

  function saved(message, page) {
    setAction(null);
    setNotice(message);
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

  function openActions(product) {
    setNotice("");
    setActionError("");
    setAction({ product, type: "menu" });
  }

  function chooseAction(type) {
    setAction({ product: action.product, type });
  }

  const deleting = action?.type === "delete";

  return (
    <section>
      <div className="admin-page-heading">
        <h1>Product</h1>
        <Link
          className="admin-button admin-button-primary"
          to={routes.admin.addProduct}
        >
          <Plus size={18} aria-hidden="true" /> Tambah produk
        </Link>
      </div>
      <div className="admin-panel">
        <div className="admin-table-toolbar">
          <label className="admin-search-field">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Cari produk</span>
            <input
              type="search"
              placeholder="Cari produk"
              maxLength={120}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <p role="status">{notice}</p>
        </div>
        {loading ? (
          <p className="admin-table-message" role="status">
            Memuat produk…
          </p>
        ) : error ? (
          <div className="admin-table-message">
            <p className="message message-error" role="alert">
              {error}
            </p>
            <button
              className="admin-button"
              type="button"
              onClick={() => refresh()}
            >
              Coba lagi
            </button>
          </div>
        ) : products.length ? (
          <div className="admin-table-scroll">
            <table className="admin-table" aria-label="Daftar produk">
              <thead>
                <tr>
                  <th scope="col">Nama produk</th>
                  <th scope="col">Harga</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <th scope="row">{product.name}</th>
                    <td>{formatPrice(product.price)}</td>
                    <td>
                      <span
                        className={`admin-status admin-status-${product.status}`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-icon-button"
                        aria-label={`Action untuk ${product.name}`}
                        aria-haspopup="dialog"
                        onClick={() => openActions(product)}
                      >
                        <Ellipsis size={20} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-table-message">
            {filters.keyword
              ? "Produk yang kamu cari belum ditemukan."
              : "Belum ada produk."}
          </p>
        )}
        {(filters.page > 1 || (!loading && hasMore)) && !error ? (
          <nav className="admin-pagination" aria-label="Halaman produk admin">
            <button
              className="admin-button"
              type="button"
              disabled={loading || searchPending || filters.page === 1}
              onClick={() => refresh(filters.page - 1)}
            >
              Sebelumnya
            </button>
            <span>Halaman {filters.page}</span>
            <button
              className="admin-button"
              type="button"
              disabled={loading || searchPending || !hasMore}
              onClick={() => refresh(filters.page + 1)}
            >
              Berikutnya
            </button>
          </nav>
        ) : null}
      </div>
      {action?.type === "menu" ? (
        <Modal
          title="Action produk"
          description={action.product.name}
          className="admin-modal"
          onDismiss={() => setAction(null)}
        >
          <div className="admin-modal-actions">
            <button
              className="admin-button"
              type="button"
              onClick={() => chooseAction("edit")}
            >
              <Pencil size={17} aria-hidden="true" /> Edit
            </button>
            {action.product.status === "active" ? (
              <button
                className="admin-button admin-button-danger"
                type="button"
                onClick={() => chooseAction("delete")}
              >
                <Trash2 size={17} aria-hidden="true" /> Delete
              </button>
            ) : (
              <button
                className="admin-button"
                type="button"
                onClick={() => chooseAction("reactivate")}
              >
                <RotateCcw size={17} aria-hidden="true" /> Reactivate
              </button>
            )}
          </div>
        </Modal>
      ) : action?.type === "edit" ? (
        <Modal
          key="edit"
          title="Edit produk"
          className="admin-modal admin-edit-modal"
          busy={busy}
          onDismiss={() => setAction(null)}
        >
          <EditProduct
            id={action.product.id}
            onPending={setBusy}
            onSaved={() => saved("Perubahan produk disimpan.", 1)}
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
          className="admin-modal"
          busy={busy}
          onDismiss={() => setAction(null)}
        >
          {actionError ? (
            <p className="message message-error" role="alert">
              {actionError}
            </p>
          ) : null}
          <div className="admin-modal-actions">
            <button
              className="admin-button"
              type="button"
              disabled={busy}
              onClick={() => setAction(null)}
            >
              Batal
            </button>
            <button
              className={`admin-button ${deleting ? "admin-button-danger" : "admin-button-primary"}`}
              type="button"
              disabled={busy}
              onClick={changeStatus}
            >
              {busy
                ? "Menyimpan…"
                : deleting
                  ? "Nonaktifkan"
                  : "Aktifkan kembali"}
            </button>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}
