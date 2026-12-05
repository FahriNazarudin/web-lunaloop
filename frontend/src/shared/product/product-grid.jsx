import { Link } from "react-router";
import { ArrowUpRight, PackageOpen } from "lucide-react";
import { formatPrice } from "../../utils/format-idr";
import { routes, productDetailPath } from "../../utils/routes";
import CollectionProductCard from "./collection-product-card";
import { coverType } from "./cover-type";

export function ProductCard({ product, heading: Heading = "h2" }) {
  const type = coverType(product.name);

  return (
    <article className="grid">
      <Link
        to={productDetailPath(product.id)}
        className="group flex min-w-0 flex-col rounded-panel border border-outline bg-surface focus-visible:!outline-offset-1"
      >
        <div className="product-photo relative aspect-square min-w-0 rounded-control bg-photo-surface !rounded-b-none !rounded-t-panel overflow-hidden">
          <img src={product.imageUri} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="flex flex-1 items-start justify-between gap-2 border-t border-outline px-3 py-3 tablet:px-4 tablet:py-4">
          <div className="grid min-w-0 flex-1 gap-1">
            {type ? (
              <p className="w-fit rounded-full bg-tinted-surface px-2 py-0.5 text-xs font-semibold text-ink">
                {type}
              </p>
            ) : null}
            <Heading className="link-title text-base font-semibold leading-tight tracking-tight lg:text-lg text-ink break-anywhere">
              {product.name}
            </Heading>
            <p className="text-sm font-medium tabular-nums text-muted break-anywhere">
              {formatPrice(product.price)}
            </p>
          </div>
          <ArrowUpRight
            className="mt-0.5 shrink-0 text-primary"
            size={18}
            aria-hidden="true"
          />
        </div>
      </Link>
    </article>
  );
}

export function ProductGrid({ products, heading = "h2", carousel = false }) {
  const Card = carousel ? CollectionProductCard : ProductCard;

  return (
    <div
      className={
        carousel
          ? "collection-track grid grid-flow-col"
          : "grid grid-cols-1 gap-5 compact:grid-cols-2 tablet:grid-cols-3 lg:grid-cols-4"
      }
    >
      {products.map((product) => (
        <Card product={product} heading={heading} key={product.id} />
      ))}
    </div>
  );
}

export function EmptyCatalog({ searching }) {
  return (
    <div className="grid justify-items-center gap-3 rounded-panel border border-outline bg-subtle px-5 py-10 text-center">
      <PackageOpen aria-hidden="true" size={31} strokeWidth={1.3} />
      <p>
        {searching
          ? "Produk yang kamu cari belum ditemukan."
          : "Belum ada produk di koleksi."}
      </p>
      {searching ? (
        <Link
          to={routes.product.index}
          className="font-semibold underline underline-offset-4"
        >
          Lihat semua produk
        </Link>
      ) : null}
    </div>
  );
}
