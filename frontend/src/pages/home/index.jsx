import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { getProduct } from "../../store/product/actions";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Button from "../../components/common/button";
import Status from "../../components/common/status";
import { coverType } from "../../shared/product/cover-type";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { productDetailPath, routes } from "../../utils/routes";

const collectionArrow =
  "absolute top-1/2 z-10 -translate-y-1/2 !rounded-full !border-transparent !bg-surface shadow-md hover:!bg-subtle disabled:hover:!bg-surface";

export default function HomePage() {
  const dispatch = useDispatch();
  const key = useId();
  const collection = useRef(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);
  const { productList } = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(getProduct({ key, filter: { page_size: 12, is_active: true } }));
  }, [dispatch, key]);

  const loading = productList.key !== key || productList.isLoading;
  const { products = [] } = productList.data ?? {};
  const error = productList.error;
  const visibleProducts = loading || error ? [] : products;
  const productCount = visibleProducts.length;

  const updateCollectionControls = useCallback(() => {
    const viewport = collection.current;
    if (!viewport) return;

    const { scrollLeft, scrollWidth, clientWidth } = viewport;
    setCanScrollBack(scrollLeft > 1);
    setCanScrollForward(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  useEffect(() => {
    if (productCount === 0) return;

    const observer = new ResizeObserver(updateCollectionControls);
    observer.observe(collection.current);
    return () => observer.disconnect();
  }, [productCount, updateCollectionControls]);

  function scrollCollection(direction) {
    const viewport = collection.current;
    const [first, second] = viewport.firstElementChild.children;
    const step =
      second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    viewport.scrollBy({ left: step * direction });
  }

  const featured = visibleProducts.find(
    ({ name, imageUri }) =>
      imageUri && (name === "Skull Volt" || coverType(name)),
  );
  return (
    <div className="pb-14 tablet:pb-20 lg:pb-24">
      <section className="bg-paper text-ink">
        <div className="page-shell grid items-center gap-8 pb-6 pt-9 tablet:grid-cols-2 tablet:py-10 lg:py-14">
          <div className="min-w-0">
            <h1 className="hero-title font-semibold leading-none tracking-tight">
              Cover padel
              <em className="mt-1 block hero-title-accent font-normal">
                &amp; tenis.
              </em>
            </h1>
            <p className="mt-4 max-w-xs text-base leading-relaxed text-muted tablet:mt-6 lg:text-lg">
              Cover raket untuk perempuan yang ingin membawa gaya sendiri ke
              lapangan.
            </p>
            <Button
              className="mt-5 !min-h-12 !rounded-full !px-5 tablet:mt-8"
              to={routes.product.index}
            >
              Jelajahi koleksi
              <ArrowUpRight aria-hidden="true" size={18} />
            </Button>
          </div>

          <div className="flex min-w-0 items-end justify-end self-stretch">
            {featured ? (
              <Link
                to={productDetailPath(featured.id)}
                className="group flex h-60 w-60 max-w-full flex-col overflow-hidden rounded-panel bg-surface focus-visible:!outline-offset-4"
              >
                <img
                  className="min-h-0 w-full flex-1 bg-photo-surface object-cover"
                  src={featured.imageUri}
                  alt=""
                  fetchPriority="high"
                />
                <span className="flex min-h-12 items-center justify-between gap-3 border-t border-outline px-4 py-2 text-sm font-semibold group-hover:text-primary tablet:min-h-14 tablet:px-6">
                  <span className="link-title">{featured.name}</span>
                  <ArrowUpRight aria-hidden="true" size={19} />
                </span>
              </Link>
            ) : (
              <div className="flex h-60 w-60 max-w-full flex-col overflow-hidden rounded-panel bg-surface">
                <img
                  className="min-h-0 w-full flex-1 object-cover"
                  src="/images/lunaloop-court.webp"
                  alt="Raket padel dan bola di tepi lapangan"
                  width={1200}
                  height={800}
                  fetchPriority="high"
                />
                <div
                  className="min-h-12 border-t border-outline tablet:min-h-14"
                  aria-hidden="true"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        className="page-shell home-collection mt-9 tablet:mt-14 lg:mt-16"
        aria-labelledby="new-collection"
      >
        <div className="mb-5 tablet:mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2
            id="new-collection"
            className="text-2xl font-normal leading-none tracking-tight mobile:text-3xl lg:text-5xl"
          >
            Baru di katalog
          </h2>
          <Link
            className="font-semibold underline underline-offset-4 ml-auto inline-flex min-h-11 items-end gap-2 text-sm text-ink mobile:text-base"
            to={routes.product.index}
          >
            Lihat semua produk
            <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
        {loading ? (
          <Status>Memuat produk…</Status>
        ) : error ? (
          <Status tone="error">{error.message}</Status>
        ) : products.length ? (
          <div className="relative">
            {productCount > 1 && (canScrollBack || canScrollForward) && (
              <>
                <Button
                  variant="icon"
                  className={`${collectionArrow} left-2`}
                  aria-label="Geser ke produk sebelumnya"
                  aria-controls="new-collection-products"
                  disabled={!canScrollBack}
                  onClick={() => scrollCollection(-1)}
                >
                  <ChevronLeft size={22} aria-hidden="true" />
                </Button>
                <Button
                  variant="icon"
                  className={`${collectionArrow} right-2`}
                  aria-label="Geser ke produk berikutnya"
                  aria-controls="new-collection-products"
                  disabled={!canScrollForward}
                  onClick={() => scrollCollection(1)}
                >
                  <ChevronRight size={22} aria-hidden="true" />
                </Button>
              </>
            )}
            <div
              className="-mx-1 snap-x snap-mandatory overflow-x-auto scroll-px-1 scroll-smooth p-4 collection-scroll motion-reduce:scroll-auto"
              id="new-collection-products"
              ref={collection}
              onScroll={updateCollectionControls}
            >
              <ProductGrid products={products} heading="h3" carousel />
            </div>
          </div>
        ) : (
          <EmptyCatalog />
        )}
      </section>
    </div>
  );
}
