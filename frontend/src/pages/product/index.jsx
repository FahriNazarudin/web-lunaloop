import { useTranslation } from "react-i18next";
import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectProductList } from "@/store/product/selector";
import { getProductList } from "@/store/actions";
import { PageError } from "../not-found";
import { useSearchParams } from "react-router";
import { searchFocus } from "@/components/ui/field";
import { Search } from "lucide-react";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { TableDetailPagination } from "../../components/common/table-detail-layout";
import Status from "../../components/common/status";

export default function ProductListPage() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const viewId = useId();
  const productList = useSelector(selectProductList);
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
      getProductList({
        key,
        page: rawPage,
        keyword: query,
        isActive: true,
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
      {loading ? (
        <Status>{t("products.loading")}</Status>
      ) : products.length ? (
        <ProductGrid products={products} />
      ) : (
        <EmptyCatalog searching={Boolean(query)} />
      )}
      {!loading && (page > 1 || hasMore) && (
        <TableDetailPagination
          label={t("nav.collection")}
          page={page}
          hasMore={hasMore}
          disabled={searchPending}
          onPageChange={goToPage}
          className="mt-10 tablet:mt-12 [&_[data-slot=pagination-link]]:size-11 [&_[data-slot=pagination-link]]:rounded-full [&_[data-slot=pagination-link]]:border [&_[data-slot=pagination-link]]:border-outline [&_[aria-current=page]]:!border-[var(--primary-text)] [&_[aria-current=page]]:bg-primary [&_[aria-current=page]]:text-on-primary"
        />
      )}
    </div>
  );
}
