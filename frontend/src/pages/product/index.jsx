import { useEffect, useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProduct } from "../../store/product/actions";
import { PageError } from "../not-found";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { routes } from "../../utils/routes";
import PaginationButton from "../../components/common/button";
import Status from "../../components/common/status";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";

export default function ProductListPage() {
  const dispatch = useDispatch();
  const viewId = useId();
  const { productList } = useSelector((state) => state.product);
  const [params, setSearchParams] = useSearchParams();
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

  function handleSearch(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSearchParams({ q: data.get("q") ?? "" });
  }

  function pageLink(number) {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (number > 1) next.set("page", number);
    return `${routes.product.index}${next.size ? `?${next}` : ""}`;
  }

  return (
    <section className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <div className="mb-5 tablet:mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-outline pb-2">
        <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
          Koleksi produk
        </h1>
        <form
          method="get"
          onSubmit={handleSearch}
          className="flex w-full max-w-sm items-center gap-2"
          role="search"
          key={query}
        >
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Cari produk</span>
            <Search
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
              size={19}
              aria-hidden="true"
            />
            <Input
              className="h-11 min-w-0 rounded-lg ps-10 shadow-none md:text-base"
              type="search"
              name="q"
              defaultValue={query}
              maxLength={120}
              placeholder="Cari produk"
            />
          </label>
          <Button
            type="submit"
            className="h-11 rounded-lg shrink-0 px-5 font-bold shadow-none"
          >
            Cari
          </Button>
        </form>
      </div>
      {query ? (
        <p className="mb-5 text-muted break-anywhere">
          Hasil pencarian untuk “{query}”
        </p>
      ) : null}
      {loading ? (
        <Status>Memuat produk…</Status>
      ) : products.length ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyCatalog searching={Boolean(query)} />
      )}
      {!loading && (page > 1 || hasMore) ? (
        <nav
          className="mt-8 flex flex-wrap items-center justify-center gap-2 compact:gap-4"
          aria-label="Halaman koleksi"
        >
          {page > 1 ? (
            <PaginationButton
              variant="outline"
              className="max-compact:!px-3"
              to={pageLink(page - 1)}
            >
              Sebelumnya
            </PaginationButton>
          ) : null}
          <span>Halaman {page}</span>
          {hasMore ? (
            <PaginationButton
              variant="outline"
              className="max-compact:!px-3"
              to={pageLink(page + 1)}
            >
              Berikutnya
            </PaginationButton>
          ) : null}
        </nav>
      ) : null}
    </section>
  );
}
