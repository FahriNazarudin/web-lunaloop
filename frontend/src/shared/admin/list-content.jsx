import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  Ellipsis,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import productAPI from "../../api-backend/product-backend";
import Modal from "../../components/common/modal";
import ProductForm from "../product/product-form";
import { formatPrice } from "../../utils/format-idr";
import { routes } from "../../utils/routes";

const pageSize = 10;

function EditProduct({ id, onSaved, onPending }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    productAPI
      .getProductById(id, signal)
      .then((data) => {
        if (!signal.aborted) setProduct(data);
      })
      .catch((failure) => {
        if (!signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [id, attempt]);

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
            setError("");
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

export default function AdminListContent() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ page: 1, keyword: "" });
  const [result, setResult] = useState(null);
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const keyword = search.trim();
  const searchPending = keyword !== filters.keyword;
  const loading = result?.filters !== filters;
  const { products = [], hasMore = false, error } = result ?? {};

  useEffect(() => {
    if (!searchPending) return;
    const timer = setTimeout(() => {
      setFilters((current) => ({ ...current, page: 1, keyword }));
    }, 350);
    return () => clearTimeout(timer);
  }, [keyword, searchPending]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const { page, keyword } = filters;
    productAPI
      .getProductList({ page, page_size: pageSize, keyword }, signal)
      .then((data) => {
        if (!signal.aborted) setResult({ filters, ...data });
      })
      .catch((failure) => {
        if (!signal.aborted) setResult({ filters, error: failure.message });
      });
    return () => controller.abort();
  }, [filters]);

  function refresh(page = filters.page) {
    setFilters((current) => ({ ...current, page }));
  }

  function saved(message, page) {
    setAction(null);
    setNotice(message);
    refresh(page);
  }

  async function changeStatus() {
    const { product, type } = action;
    const deleting = type === "delete";
    setBusy(true);
    setActionError("");
    try {
      if (deleting) await productAPI.deleteProduct(product.id);
      else await productAPI.reactivateProduct(product.id);
      saved(deleting ? "Produk dinonaktifkan." : "Produk diaktifkan kembali.");
    } catch (failure) {
      setActionError(failure.message);
    } finally {
      setBusy(false);
    }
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
