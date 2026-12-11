import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Marquee from "react-fast-marquee";
import Button from "../../components/common/button";
import Status from "../../components/common/status";
import { coverType } from "../../shared/product/cover-type";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { getProduct } from "../../store/product/actions";
import { formatProductPrice } from "../../utils/format-idr";
import { productDetailPath, routes } from "../../utils/routes";

const collaborations = [
  {
    image: "/images/DRcQAVCErev.webp",
    handle: "nessasalvyana88",
    post: "https://www.instagram.com/p/DRcQAVCErev/?img_index=1",
    caption: "lucu bgt tmpt raketnyaaaa.. bahannya ga gampang kotor…",
  },
  {
    image: "/images/DRLrcaFE1z3.webp",
    handle: "sanessgintingsalamor",
    post: "https://www.instagram.com/p/DRLrcaFE1z3/?img_index=1",
    caption:
      "Bawa energi, bawa semangat, bawa tas padel kece by @lunaloop_id 🩷",
  },
  {
    image: "/images/DRHFZdwkwH7.webp",
    handle: "anggitaadistyas",
    post: "https://www.instagram.com/p/DRHFZdwkwH7/?img_index=1",
    caption: "Padel with @lunaloop_id 🎾",
  },
  {
    image: "/images/DQgsEZokh60.webp",
    handle: "fajarinarr",
    post: "https://www.instagram.com/p/DQgsEZokh60/?img_index=1",
    caption: "Padel day at bdggg luv the vibes, the friendly weather…",
  },
  {
    image: "/images/DPxedYdku89.webp",
    handle: "seviqfebinita",
    post: "https://www.instagram.com/p/DPxedYdku89/?img_index=1",
    caption: "padel racket cover gemasss fr @lunaloop_id 🎀✨🎾",
  },
  {
    image: "/images/DPTMxX3Emen.webp",
    handle: "kusumanggi",
    post: "https://www.instagram.com/p/DPTMxX3Emen/?img_index=1",
    caption: "a little sweat, a lot of style🤪🫵🏻",
  },
  {
    image: "/images/DbkJ32UkdGe.webp",
    handle: "meritapramandani",
    post: "https://www.instagram.com/p/DbkJ32UkdGe/?img_index=1",
    caption:
      "Swing, style, smile 🌸🧑🏻‍🩰 cover raket super gemeccc dari @lunaloop_id 🫶🏻",
  },
  {
    image: "/images/DYMom2vzKOW.webp",
    handle: "potpadelclub",
    post: "https://www.instagram.com/p/DYMom2vzKOW/",
    caption: "POT club x @lunaloop_id 🌸",
  },
  {
    image: "/images/DgwlKt4zziq.webp",
    handle: "padelanggun",
    post: "https://www.instagram.com/padelanggun/reel/DgwlKt4zziq/",
    caption: "Cover raket gemes by @lunaloop_id",
  },
  {
    image: "/images/DbW6Wu4AeqV.webp",
    handle: "annaairawati",
    post: "https://www.instagram.com/p/DbW6Wu4AeqV/?img_index=1",
    caption:
      "Playing at @sunrise_court with my new racket cover from @lunaloop_id 🎀",
  },
];

function FeaturedProduct({ product, secondary = false }) {
  return (
    <Link
      to={productDetailPath(product.id)}
      className={`home-feature ${secondary ? "home-feature-secondary" : ""}`}
    >
      <span className="home-feature-image">
        {product.imageUri && <img src={product.imageUri} alt="" />}
      </span>
      <span className="grid gap-1">
        <span className="text-xs font-medium text-primary">
          {secondary ? (coverType(product.name) ?? "Koleksi") : "Unggulan"}
        </span>
        <strong className="font-semibold">{product.name}</strong>
        {!secondary && (
          <span className="text-sm font-semibold">
            {formatProductPrice(product)}
          </span>
        )}
      </span>
      {!secondary && (
        <ChevronRight
          className="ml-auto tablet:hidden"
          size={16}
          aria-hidden="true"
        />
      )}
    </Link>
  );
}

export default function HomePage() {
  const dispatch = useDispatch();
  const key = useId();
  const catalogRegion = useRef(null);
  const communityRegion = useRef(null);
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

  const updateCatalogControls = useCallback(() => {
    const viewport = catalogRegion.current;
    if (!viewport) return;

    const { scrollLeft, scrollWidth, clientWidth } = viewport;
    setCanScrollBack(scrollLeft > 1);
    setCanScrollForward(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  useEffect(() => {
    const viewport = catalogRegion.current;
    if (!viewport) return;

    const observer = new ResizeObserver(updateCatalogControls);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [productCount, updateCatalogControls]);

  function scrollCatalog(direction) {
    const viewport = catalogRegion.current;
    const [first, second] = viewport.firstElementChild.children;
    if (!second) return;

    const step =
      second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    viewport.scrollBy({ left: step * direction });
  }

  useEffect(() => {
    const region = communityRegion.current;

    function hideMarqueeCopies() {
      for (const copy of region.querySelectorAll(".rfm-marquee > .rfm-child")) {
        copy.setAttribute("aria-hidden", "true");
        for (const link of copy.querySelectorAll("a[href]")) link.tabIndex = -1;
      }
    }

    hideMarqueeCopies();
    const observer = new MutationObserver(hideMarqueeCopies);
    observer.observe(region, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const featured =
    visibleProducts.find(({ name }) => name === "Riviera Stripes") ??
    visibleProducts[0];
  const secondary =
    visibleProducts.find(
      ({ name }) => name === "Blush Scallop" && name !== featured?.name
    ) ?? visibleProducts.find(({ id }) => id !== featured?.id);
  return (
    <>
      <section className="home-hero">
        <div className="shop-container home-hero-inner">
          <div className="min-w-0">
            <h1 className="hero-title font-semibold tracking-tight">
              Gaya kamu{" "}
              <em className="hero-title-accent font-medium">di setiap set.</em>
            </h1>
            <p className="mt-2 max-w-[23rem] text-sm text-muted tablet:mt-4 tablet:text-base">
              Lindungi raket padel dan tenismu dengan cover berdesain ekspresif.
            </p>
            <div className="mt-4 flex gap-4 tablet:mt-6">
              <Button
                className="shop-pill !w-full tablet:!w-fit"
                to={routes.product.index}
              >
                Jelajahi koleksi
              </Button>
              <a
                className="shop-quiet-pill hidden tablet:inline-flex"
                href="#komunitas"
              >
                Galeri komunitas
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="home-section" aria-labelledby="new-collection">
        <div className="shop-container">
          <div className="home-section-heading">
            <div>
              <h2 id="new-collection" className="shop-heading">
                Baru di katalog
              </h2>
            </div>
            <Link
              className="text-sm font-semibold text-primary"
              to={routes.product.index}
            >
              Lihat semua produk
            </Link>
          </div>
          {loading ? (
            <Status>Memuat produk…</Status>
          ) : error ? (
            <Status tone="error">{error.message}</Status>
          ) : productCount > 0 ? (
            <>
              <div className="mb-2 flex justify-end gap-2">
                <Button
                  variant="icon"
                  className="shop-round"
                  aria-label="Geser ke produk sebelumnya"
                  aria-controls="new-collection-products"
                  disabled={!canScrollBack}
                  onClick={() => scrollCatalog(-1)}
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </Button>
                <Button
                  variant="icon"
                  className="shop-round"
                  aria-label="Geser ke produk berikutnya"
                  aria-controls="new-collection-products"
                  disabled={!canScrollForward}
                  onClick={() => scrollCatalog(1)}
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </Button>
              </div>
              <div
                className="collection-scroll catalog-scroll snap-x snap-mandatory overflow-x-auto scroll-smooth motion-reduce:scroll-auto"
                id="new-collection-products"
                ref={catalogRegion}
                onScroll={updateCatalogControls}
                tabIndex={0}
                role="region"
                aria-labelledby="new-collection"
              >
                <ProductGrid products={visibleProducts} heading="h3" carousel />
              </div>
            </>
          ) : (
            <EmptyCatalog />
          )}
        </div>
      </section>
      <section
        id="komunitas"
        className="home-section scroll-mt-20 bg-tinted-surface"
        aria-labelledby="community-title"
      >
        <div className="shop-container">
          <div className="home-section-heading">
            <div>
              <h2 id="community-title" className="shop-heading">
                Dipakai di lapangan oleh komunitas kami
              </h2>
              <p className="mt-1 text-sm text-muted">
                Momen kolaborasi bersama kreator dan pemain padel di Instagram
                @lunaloop_id.
              </p>
            </div>
          </div>
          <div
            className="collection-scroll"
            id="community-marquee"
            ref={communityRegion}
            tabIndex={0}
            role="region"
            aria-labelledby="community-title"
          >
            <Marquee className="home-marquee" autoFill speed={34}>
              <div className="grid grid-flow-col auto-cols-[calc((100cqw_-_0.5rem)/2)] gap-2 tablet:auto-cols-[calc((100cqw_-_4.5rem)/4)] tablet:gap-6">
                {collaborations.map(
                  ({ image, handle, post, caption }, index) => (
                    <a
                      key={post}
                      className="group snap-start overflow-hidden rounded-2xl border border-outline bg-paper hover:border-primary"
                      href={post}
                    >
                      <div className="aspect-[3/4] bg-photo-surface">
                        <img
                          className="block size-full object-cover"
                          src={image}
                          alt=""
                          loading={index < 4 ? "eager" : "lazy"}
                          decoding="async"
                        />
                      </div>
                      <div className="break-anywhere space-y-1 p-2 text-xs tablet:p-4 tablet:text-sm">
                        <p className="font-semibold group-hover:underline">
                          <span className="sr-only">
                            Lihat unggahan Instagram dari{" "}
                          </span>
                          @{handle}
                        </p>
                        <p className="line-clamp-3 text-muted">{caption}</p>
                      </div>
                    </a>
                  )
                )}
              </div>
            </Marquee>
          </div>
        </div>
      </section>
    </>
  );
}
