import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectProductList } from "@/store/product/selector";
import { Link } from "react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Marquee from "react-fast-marquee";
import Button from "../../components/common/button";
import Status from "../../components/common/status";
import { EmptyCatalog, ProductGrid } from "../../shared/product/product-grid";
import { getProductList } from "@/store/actions";
import { routes } from "../../utils/routes";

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

export default function HomePage() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const key = useId();
  const catalogRegion = useRef(null);
  const communityRegion = useRef(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);
  const productList = useSelector(selectProductList);

  useEffect(() => {
    dispatch(getProductList({ key, pageSize: 12, isActive: true }));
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

  return (
    <>
      <section className="grid bg-tinted-surface before:pointer-events-none before:z-[1] before:[grid-area:1/1] before:bg-[linear-gradient(var(--tinted-surface),transparent_6rem)] tablet:before:bg-[linear-gradient(to_right,var(--tinted-surface),transparent_58%)]">
        <div className="container self-center py-[clamp(1.5rem,4vw,4.5rem)] tablet:z-[2] tablet:[grid-area:1/1]">
          <h1 className="text-[clamp(2.65rem,7.5vw,6rem)] font-normal leading-[0.98] tracking-[-0.055em] text-ink tablet:text-[clamp(2.9rem,6.1vw,6rem)]">
            {t("home.title")}{" "}
            <em className="mt-[0.07em] block text-primary">
              {t("home.emphasis")}
            </em>
          </h1>
          <p className="mt-4 max-w-[23rem] text-sm leading-relaxed text-muted tablet:text-base">
            {t("home.description")}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button pill to={routes.product.index}>
              {t("home.explore")}
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
            <a
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-outline bg-paper px-4 py-2 text-sm font-semibold leading-normal text-control-text hover:bg-tinted-surface"
              href="#komunitas"
            >
              {t("home.gallery")}
            </a>
          </div>
        </div>
        <img
          className="block h-[clamp(17rem,72vw,25rem)] w-full object-cover object-[80%_center] [grid-area:1/1] tablet:h-[clamp(28rem,56.25vw,48rem)] tablet:object-right"
          src="/images/lunaloop-hero.webp"
          alt={t("home.heroAlt")}
          width={1672}
          height={941}
          fetchPriority="high"
        />
      </section>
      <section className="py-section" aria-labelledby="new-collection">
        <div className="container">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 tablet:mb-8">
            <h2 id="new-collection" className="text-heading text-primary">
              {t("home.new")}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
                to={routes.product.index}
              >
                {t("products.viewAll")}
              </Link>
              {productCount > 1 && (
                <div className="flex gap-2">
                  <Button
                    variant="icon"
                    aria-label={t("home.previous")}
                    aria-controls="new-collection-products"
                    disabled={!canScrollBack}
                    onClick={() => scrollCatalog(-1)}
                  >
                    <ChevronLeft size={20} aria-hidden="true" />
                  </Button>
                  <Button
                    variant="icon"
                    aria-label={t("home.next")}
                    aria-controls="new-collection-products"
                    disabled={!canScrollForward}
                    onClick={() => scrollCatalog(1)}
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </div>
          {loading ? (
            <Status>{t("products.loading")}</Status>
          ) : error ? (
            <Status tone="error">{error.message}</Status>
          ) : productCount > 0 ? (
            <div
              className="[scrollbar-width:none] [container-type:inline-size] snap-x snap-mandatory overflow-x-auto scroll-smooth motion-reduce:scroll-auto"
              id="new-collection-products"
              ref={catalogRegion}
              onScroll={updateCatalogControls}
              tabIndex={0}
              role="region"
              aria-labelledby="new-collection"
            >
              <ProductGrid products={visibleProducts} heading="h3" carousel />
            </div>
          ) : (
            <EmptyCatalog />
          )}
        </div>
      </section>
      <section
        id="komunitas"
        className="py-section scroll-mt-20"
        aria-labelledby="community-title"
      >
        <div className="container">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 tablet:mb-8">
            <div>
              <h2 id="community-title" className="text-heading text-primary">
                {t("home.community")}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {t("home.communityIntro")}
              </p>
            </div>
          </div>
          <div
            className="[scrollbar-width:none]"
            id="community-marquee"
            ref={communityRegion}
            tabIndex={0}
            role="region"
            aria-labelledby="community-title"
          >
            <Marquee
              className="[container-type:inline-size] [&_.rfm-child]:pe-2 tablet:[&_.rfm-child]:pe-6"
              autoFill
              pauseOnHover
              speed={34}
            >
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
                      <div className="[overflow-wrap:anywhere] space-y-1 p-2 text-xs tablet:p-4 tablet:text-sm">
                        <p className="font-semibold group-hover:underline">
                          <span className="sr-only">
                            {t("home.instagram")}{" "}
                          </span>
                          @{handle}
                        </p>
                        <p className="line-clamp-3 text-muted">{caption}</p>
                      </div>
                    </a>
                  ),
                )}
              </div>
            </Marquee>
          </div>
        </div>
      </section>
    </>
  );
}
