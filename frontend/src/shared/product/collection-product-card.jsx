import { Link } from "react-router";
import { formatProductPrice } from "../../utils/format-idr";
import { productDetailPath } from "../../utils/routes";
import { coverType } from "./cover-type";

export default function CollectionProductCard({ product, heading: Heading }) {
  const type = coverType(product.name);

  return (
    <article className="group flex min-w-0 snap-start flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-photo-surface">
        <img
          src={product.imageUri}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover object-center motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105 motion-safe:group-focus-within:scale-105"
        />
        {type && (
          <span className="absolute left-3 top-3 rounded-full bg-surface px-3 py-1 text-xs font-medium tablet:left-4 tablet:top-4 tablet:text-sm">
            {type}
          </span>
        )}
      </div>
      <div className="flex flex-1 items-baseline justify-between gap-x-3 px-0.5 text-sm leading-snug tracking-tight tablet:text-base">
        <Heading className="min-w-0 font-medium break-anywhere">
          {product.name}
        </Heading>
        <p className="shrink-0 whitespace-nowrap tabular-nums">
          {formatProductPrice(product)}
        </p>
      </div>
      <Link
        to={productDetailPath(product.id)}
        aria-label={`Lihat produk ${product.name}`}
        className="flex items-center justify-center rounded-3xl border border-ink py-1 text-sm font-medium hover:bg-subtle focus-visible:bg-subtle focus-visible:!outline-offset-2 tablet:text-base"
      >
        Lihat produk
      </Link>
    </article>
  );
}
