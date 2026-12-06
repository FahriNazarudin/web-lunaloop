import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProduct } from "../../store/product/actions";
import { PageError } from "../not-found";
import { Link, useSearchParams } from "react-router";
import { EmptyCatalog, ProductCard } from "../../shared/product/product-grid";
import { productDetailPath } from "../../utils/routes";
import { formatProductPrice } from "../../utils/format-idr";
import TableDetailLayout from "../../components/common/table-detail-layout";

const columns = [
  {
    key: "name",
    header: "Nama produk",
    rowHeader: true,
    cellClassName: "break-anywhere",
    render: (product) => (
      <Link
        className="underline underline-offset-4"
        to={productDetailPath(product.id)}
      >
        {product.name}
      </Link>
    ),
  },
  {
    key: "price",
    header: "Harga",
    cellClassName: "whitespace-nowrap",
    render: (product) => formatProductPrice(product),
  },
];

export default function ProductListPage() {
  const [view, setView] = useState("card");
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
    <div className="px-6  pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16">
      <TableDetailLayout
        caption="Koleksi produk"
        columns={columns}
        rows={products}
        // propsLeft={
        //   <div className="min-w-0">
        //     <h1 className="break-anywhere text-4xl tablet:text-5xl lg:text-6xl">
        //       Koleksi produk
        //     </h1>
        //   </div>
        // }
        searchProps={{ value: search, onChange: setSearch }}
        showViewToggle
        view={view}
        // onViewChange={setView}
        renderCard={(product) => <ProductCard product={product} />}
        cardGridClassName="grid-cols-1 gap-5 compact:grid-cols-2 tablet:grid-cols-3 lg:grid-cols-4"
        loading={loading}
        loadingText="Memuat produk…"
        emptyContent={<EmptyCatalog searching={Boolean(query)} />}
        pagination={
          !loading && (page > 1 || hasMore)
            ? { page, hasMore, disabled: searchPending, onPageChange: goToPage }
            : undefined
        }
      />
    </div>
  );
}
