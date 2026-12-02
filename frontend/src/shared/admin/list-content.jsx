import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Search } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { ProductGrid } from "../../shared/product/product-grid";
import { getProduct } from "../../store/product/actions";
import { routes } from "../../utils/routes";

const pageSize = 8;
const searchDelay = 350;

export default function AdminListContent() {
  const dispatch = useDispatch();
  const { productList, isLoading, error } = useSelector(
    (state) => state.product,
  );
  const { products = [], hasMore = false } = productList ?? {};
  const loading = isLoading || Array.isArray(productList);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    page: 1,
    page_size: pageSize,
    keyword: "",
  });
  const keyword = search.trim();
  const searchPending = keyword !== filters.keyword;

  useEffect(() => {
    if (!searchPending) return;
    const timer = setTimeout(() => {
      setFilters((current) => ({ ...current, page: 1, keyword }));
    }, searchDelay);
    return () => clearTimeout(timer);
  }, [keyword, searchPending]);

  useEffect(() => {
    dispatch(getProduct({ filter: filters }));
  }, [dispatch, filters]);

  function goToPage(page) {
    setFilters((current) => ({ ...current, page }));
  }

  return (
    <section className="shell content-page">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Panel admin</span>
          <h1>Kelola produk</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="button button-outline" to={routes.dashboard}>
            Profil akun
          </Link>
          <Link className="button" to={routes.admin.addProduct}>
            Tambah produk
          </Link>
        </div>
      </div>
      <div className="section-heading catalog-heading">
        <div className="search-form admin-search" role="search">
          <Search size={19} aria-hidden="true" />
          <label className="sr-only" htmlFor="admin-product-search">
            Cari produk
          </label>
          <input
            id="admin-product-search"
            type="search"
            value={search}
            maxLength={120}
            placeholder="Cari produk"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      {loading ? (
        <p role="status">Memuat produk…</p>
      ) : error ? (
        <>
          <p className="message message-error" role="alert">
            {error}
          </p>
          <button
            className="button button-outline"
            type="button"
            onClick={() => dispatch(getProduct({ filter: filters }))}
          >
            Coba lagi
          </button>
        </>
      ) : products.length ? (
        <ProductGrid products={products} />
      ) : (
        <p className="empty-state">
          {filters.keyword
            ? "Produk yang kamu cari belum ditemukan."
            : "Belum ada produk."}
        </p>
      )}
      {!loading && !error && (filters.page > 1 || hasMore) ? (
        <nav className="pagination" aria-label="Halaman produk admin">
          <button
            className="button button-outline"
            type="button"
            disabled={searchPending || filters.page === 1}
            onClick={() => goToPage(filters.page - 1)}
          >
            Sebelumnya
          </button>
          <span>Halaman {filters.page}</span>
          <button
            className="button button-outline"
            type="button"
            disabled={searchPending || !hasMore}
            onClick={() => goToPage(filters.page + 1)}
          >
            Berikutnya
          </button>
        </nav>
      ) : null}
    </section>
  );
}
