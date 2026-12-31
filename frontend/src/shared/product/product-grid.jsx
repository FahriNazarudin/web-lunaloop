import StorePhoto from "../../components/common/store-photo";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { PackageOpen } from "lucide-react";
import { formatProductPrice } from "../../utils/format-idr";
import { routes, productDetailPath } from "../../utils/routes";
import Button from "../../components/common/button";
import { coverType } from "./cover-type";

const cardClasses =
  "group h-full rounded-2xl border border-outline bg-paper p-[0.65rem] hover:border-[var(--primary-text)] focus-within:border-[var(--primary-text)] tablet:p-4";

export function ProductCardContent({ product, heading: Heading = "h2" }) {
  const { t } = useTranslation();
  const type = coverType(product.name, t) ?? product.category?.name;

  return (
    <div className="grid gap-1">
      <div className="mb-2 aspect-[3/4] overflow-hidden rounded-xl bg-photo-surface">
        {product.imageUri && (
          <StorePhoto
            src={product.imageUri}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition-transform duration-panel ease-motion motion-safe:group-hover:scale-[1.035] motion-safe:group-focus-within:scale-[1.035]"
          />
        )}
      </div>
      {type && <p className="text-xs text-muted">{type}</p>}
      <Heading className="[overflow-wrap:anywhere] text-base font-semibold">
        {product.name}
      </Heading>
      <p className="text-sm font-semibold tabular-nums text-primary">
        {formatProductPrice(product, t)}
      </p>
    </div>
  );
}

export function ProductCard({ product, heading }) {
  return (
    <article>
      <Link
        className={`${cardClasses} block`}
        to={productDetailPath(product.id)}
      >
        <ProductCardContent product={product} heading={heading} />
      </Link>
    </article>
  );
}

export function ProductGrid({ products, heading = "h2", carousel = false }) {
  const { t } = useTranslation();
  return (
    <div
      className={
        carousel
          ? "grid grid-flow-col auto-cols-[min(16rem,82cqw)] gap-4 tablet:auto-cols-[calc((100cqw-3rem)/3)] tablet:gap-6 min-[1120px]:auto-cols-[calc((100cqw-4.5rem)/4)]"
          : "grid grid-cols-2 gap-4 tablet:grid-cols-3 tablet:gap-6 lg:grid-cols-4"
      }
    >
      {products.map((product) =>
        carousel ? (
          <article
            className={`${cardClasses} flex min-w-0 snap-start flex-col justify-between gap-4`}
            key={product.id}
          >
            <ProductCardContent product={product} heading={heading} />
            <Button
              to={productDetailPath(product.id)}
              variant="outline"
              aria-label={t("products.viewName", { name: product.name })}
              pill
              className="!w-full !border-primary !text-primary"
            >
              {t("products.view")}
            </Button>
          </article>
        ) : (
          <ProductCard product={product} heading={heading} key={product.id} />
        ),
      )}
    </div>
  );
}

export function EmptyCatalog({ searching }) {
  const { t } = useTranslation();
  return (
    <div className="grid justify-items-center gap-3 rounded-panel border border-outline bg-subtle px-5 py-10 text-center">
      <PackageOpen aria-hidden="true" size={31} strokeWidth={1.3} />
      <p>{searching ? t("products.noResults") : t("products.noCollection")}</p>
      {searching ? (
        <Link
          to={routes.product.index}
          className="font-semibold underline underline-offset-4"
        >
          {t("products.viewAll")}
        </Link>
      ) : null}
    </div>
  );
}
