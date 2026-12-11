import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProduct } from "../../store/product/actions";
import { PageError } from "../not-found";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { TableDetailPagination } from "../../components/common/table-detail-layout";
import Status from "../../components/common/status";

export default function ProductListPage() {
  const dispatch = useDispatch();
  const viewId = useId();
  const { productList } = useSelector((state) => state.product);
  const [params, setSearchParams] = useSearchParams();
  const query = params.get("q") || "";
  const [search, setSearch] = useState(query);
  const nextQuery = search.trim();
  const searchPending = search !== query && nextQuery !== query;
  const rawPage = params.get("page") ?? undefined;
  const page = Number(rawPage ?? 1);
  const key = JSON.stringify([viewId, rawPage, query]);

  useEffect(() => {
    dispatch(
      getProduct({
        key,
        filter: { page: rawPage, keyword: query, is_active: true },
      }),
    );
  }, [dispatch, key, rawPage, query]);

  useEffect(() => {
    setSearch(query);
  }, [query]);

  useEffect(() => {
    if (!searchPending) return;
    const timeout = setTimeout(() => {
      setSearchParams(nextQuery ? { q: nextQuery } : {});
    }, 350);
    return () => clearTimeout(timeout);
  }, [nextQuery, searchPending, setSearchParams]);

  const loading = productList.key !== key || productList.isLoading;
  const { products = [], hasMore = false } = productList.data ?? {};
  if (!loading && productList.error)
    return <PageError error={productList.error} />;

  function goToPage(number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (number > 1) next.set("page", number);
    setSearchParams(next);
  }

  return (
    <div className="shop-container shop-page">
      <h1 className="shop-heading">Koleksi</h1>
      <p className="mt-1 text-sm text-muted">
        <span className="tablet:hidden">
          Cover raket padel &amp; tenis bermotif ekspresif.
        </span>
        <span className="hidden tablet:inline">
          Temukan motif cover raket padel dan tenis yang sesuai gayamu.
        </span>
      </p>
      <div className="mb-6 mt-6 tablet:mb-8 tablet:mt-8">
        <label className="mb-1 block text-sm font-semibold" htmlFor={viewId}>
          Cari produk
        </label>
        <div className="catalog-search">
          <Search
            className="pointer-events-none absolute left-4 top-3.5 text-muted"
            size={20}
            aria-hidden="true"
          />
          <input
            id={viewId}
            type="search"
            value={search}
            maxLength={120}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari motif cover..."
            className="catalog-search-input h-12 w-full rounded-full border border-outline bg-white pl-11 pr-4 text-sm placeholder:text-muted"
          />
        </div>
      </div>
      {loading ? (
        <Status>Memuat produk…</Status>
      ) : products.length ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyCatalog searching={Boolean(query)} />
      )}
      {!loading && (page > 1 || hasMore) && (
        <TableDetailPagination
          label="koleksi"
          page={page}
          hasMore={hasMore}
          disabled={searchPending}
          onPageChange={goToPage}
          className="catalog-pagination mt-10 tablet:mt-12"
        />
      )}
    </div>
  );
}
