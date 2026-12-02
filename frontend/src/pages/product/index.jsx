import { Form, Link, useLoaderData, useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { getProducts } from "../../api-backend/product-backend";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";

export function loadProducts({ request }) {
  const { search } = new URL(request.url);
  return getProducts(search, request.signal);
}

export default function Catalog() {
  const { products, hasMore } = useLoaderData();
  const [params] = useSearchParams();
  const query = params.get("q") || "";
  const page = Number(params.get("page") || 1);

  function pageLink(number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (number > 1) next.set("page", number);
    return `/products${next.size ? `?${next}` : ""}`;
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
      {products.length ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyCatalog searching={Boolean(query)} />
      )}
      {page > 1 || hasMore ? (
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
