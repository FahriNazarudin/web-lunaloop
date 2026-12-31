import { useTranslation } from "react-i18next";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectProductList } from "@/store/product/selector";
import { getProductList } from "@/store/actions";
import { PageError } from "../not-found";
import { useSearchParams } from "react-router";
import { searchFocus } from "@/components/ui/field";
import { Search } from "lucide-react";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import Button from "../../components/common/button";
import Status from "../../components/common/status";

export default function ProductListPage() {
  const { t } = useTranslation();
  const viewId = useId();
  const [params, setSearchParams] = useSearchParams();
  const query = params.get("q") || "";
  const [search, setSearch] = useState(query);
  const nextQuery = search.trim();
  const searchPending = search !== query && nextQuery !== query;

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

  return (
    <div className="container pt-6 pb-10 tablet:py-12">
      <h1 className="text-heading text-primary">{t("nav.collection")}</h1>
      <p className="mt-1 text-sm text-muted">
        <span className="tablet:hidden">{t("products.shortDescription")}</span>
        <span className="hidden tablet:inline">
          {t("products.description")}
        </span>
      </p>
      <div className="mb-6 mt-6 tablet:mb-8 tablet:mt-8">
        <label className="mb-1 block text-sm font-semibold" htmlFor={viewId}>
          {t("common.findProducts")}
        </label>
        <div className="relative max-w-lg">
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
            placeholder={t("products.search")}
            className={`${searchFocus} h-12 w-full rounded-full border border-control-line bg-paper pl-11 pr-4 text-sm placeholder:text-control-muted`}
          />
        </div>
      </div>
      <ProductResults key={query} query={query} searchPending={searchPending} />
    </div>
  );
}

function ProductResults({ query, searchPending }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const viewId = useId();
  const sentinel = useRef(null);
  // Keep the API offset stable if the screen rotates mid-scroll.
  const [pageSize] = useState(() => {
    const rows = 4;
    if (window.matchMedia("(min-width: 1024px)").matches) return rows * 4;
    if (window.matchMedia("(min-width: 721px)").matches) return rows * 3;
    return rows * 2;
  });
  const [{ page, previous }, setBatch] = useState({ page: 1, previous: [] });
  const key = JSON.stringify([viewId, query, page]);
  const productList = useSelector(selectProductList);
  const current = productList.key === key ? productList : null;
  const loading = !current || current.isLoading;
  const { data, error } = current ?? {};
  const products = useMemo(() => {
    if (!data) return previous;
    const byId = new Map(previous.map((product) => [product.id, product]));
    for (const product of data.products) byId.set(product.id, product);
    return Array.from(byId.values());
  }, [data, previous]);

  const loadBatch = useCallback(() => {
    dispatch(
      getProductList({ key, page, pageSize, keyword: query, isActive: true }),
    );
  }, [dispatch, key, page, pageSize, query]);

  useEffect(loadBatch, [loadBatch]);

  useEffect(() => {
    if (!data?.hasMore || searchPending || !sentinel.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setBatch({ page: page + 1, previous: products });
      },
      { rootMargin: "0px 0px 160px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [data, page, products, searchPending]);

  if (!products.length) {
    if (loading) return <Status>{t("products.loading")}</Status>;
    if (error) return <PageError error={error} />;
    return <EmptyCatalog searching={Boolean(query)} />;
  }

  return (
    <>
      <ProductGrid products={products} />
      {data?.hasMore && (
        <div ref={sentinel} className="h-px" aria-hidden="true" />
      )}
      {loading && (
        <p role="status" className="mt-6 text-center text-muted">
          {t("products.loading")}
        </p>
      )}
      {error && (
        <div className="mt-6 text-center">
          <Status tone="error">{error.message}</Status>
          <Button variant="outline" pill onClick={loadBatch}>
            {t("common.retry")}
          </Button>
        </div>
      )}
    </>
  );
}
