import { useEffect, useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProduct } from "../../store/product/actions";
import { PageError } from "../not-found";
import { Form, Link, useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { routes } from "../../utils/routes";

export default function ProductListPage() {
  const dispatch = useDispatch();
  const viewId = useId();
  const { productList } = useSelector((state) => state.product);
  const [params] = useSearchParams();
  const query = params.get("q") || "";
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

  const loading = productList.key !== key || productList.isLoading;
  const { products = [], hasMore } = productList.data ?? {};
  if (!loading && productList.error)
    return <PageError error={productList.error} />;

  function pageLink(number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (number > 1) next.set("page", number);
    return `${routes.product.index}${next.size ? `?${next}` : ""}`;
  }

  return (
    <section className="shell content-page">
      <div className="section-heading catalog-heading">
        <div>
          <span className="eyebrow">LunaLoop</span>
          <h1>Koleksi produk</h1>
        </div>
        <Form method="get" className="search-form" role="search" key={query}>
          <label className="sr-only" htmlFor="catalog-search">
            Cari produk
          </label>
          <Search size={19} aria-hidden="true" />
          <input
            id="catalog-search"
            type="search"
            name="q"
            defaultValue={query}
            maxLength={120}
            placeholder="Cari produk"
          />
          <button type="submit" className="button">
            Cari
          </button>
        </Form>
      </div>
      {query ? (
        <p className="search-summary">Hasil pencarian untuk “{query}”</p>
      ) : null}
      {loading ? (
        <p role="status">Memuat produk…</p>
      ) : products.length ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyCatalog searching={Boolean(query)} />
      )}
      {!loading && (page > 1 || hasMore) ? (
        <nav className="pagination" aria-label="Halaman koleksi">
          {page > 1 ? (
            <Link className="button button-outline" to={pageLink(page - 1)}>
              Sebelumnya
            </Link>
          ) : null}
          <span>Halaman {page}</span>
          {hasMore ? (
            <Link className="button button-outline" to={pageLink(page + 1)}>
              Berikutnya
            </Link>
          ) : null}
        </nav>
      ) : null}
    </section>
  );
}
