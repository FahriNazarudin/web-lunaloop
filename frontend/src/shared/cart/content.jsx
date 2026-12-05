import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import Status from "../../components/common/status";
import TableDetailLayout from "../../components/common/table-detail-layout";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Separator } from "../../components/ui/separator";
import { checkoutRequested } from "../../store/order";
import {
  deleteCartItem,
  getCart,
  updateCartItem,
} from "../../store/cart/actions";
import { formatPrice } from "../../utils/format-idr";
import { routes, productDetailPath } from "../../utils/routes";

const subtotal = ({ price, quantity }) => BigInt(price) * BigInt(quantity);

function QuantityControl({ item, saving, maxQuantity, onAdjust }) {
  const label = `${item.name} kategori ${item.categoryName}`;

  return (
    <div
      className="inline-flex max-w-full items-center rounded-md border border-outline text-center text-sm tabular-nums"
      role="group"
      aria-label={`Jumlah ${label}`}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 shrink-0"
        aria-label={`Kurangi jumlah ${label}`}
        disabled={saving || item.quantity === 1}
        onClick={() => onAdjust(-1)}
      >
        <Minus size={16} aria-hidden="true" />
      </Button>
      <span className="min-w-6 break-anywhere px-1" aria-live="polite">
        {item.quantity}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-11 shrink-0"
        aria-label={`Tambah jumlah ${label}`}
        disabled={saving || item.quantity >= maxQuantity}
        onClick={() => onAdjust(1)}
      >
        <Plus size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}

function CartItemCard({ item, busy, maxQuantity, onAdjust, onRemove }) {
  return (
    <Card className="pt-0">
      <CardHeader className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-3 p-4 sm:grid-cols-[4rem_minmax(0,1fr)] sm:px-5">
        <img
          className="aspect-square w-full rounded-md bg-photo-surface object-contain"
          src={item.imageUri}
          alt=""
          width="64"
          height="64"
        />
        <div className="min-w-0 break-anywhere">
          <CardTitle>
            <Link
              className="hover:underline"
              to={productDetailPath(item.productId)}
            >
              {item.name}
            </Link>
          </CardTitle>
          <p className="mt-1 text-sm text-muted">
            {item.categoryName} · {formatPrice(item.price)} per unit
          </p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pb-4 sm:px-5">
        <QuantityControl
          item={item}
          saving={busy}
          maxQuantity={maxQuantity}
          onAdjust={onAdjust}
        />
        <div className="flex flex-wrap items-center gap-x-3">
          <strong className="break-anywhere tabular-nums">
            {formatPrice(subtotal(item))}
          </strong>
          <Button
            type="button"
            variant="link"
            className="min-h-11 px-2"
            aria-label={`Hapus ${item.name} kategori ${item.categoryName}`}
            disabled={busy}
            onClick={onRemove}
          >
            Hapus
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CartContent() {
  const [search, setSearch] = useState("");
  const { items, userId, isLoading, saving, loadError, error } = useSelector(
    (state) => state.cart,
  );
  const dispatch = useDispatch();
  const {
    session: { user },
  } = useSelector((state) => state.auth);
  const viewId = useId();
  const key = JSON.stringify([viewId, user.id]);
  const { checkout: checkoutState } = useSelector((state) => state.order);
  const { loading: checkingOut, error: checkoutError } =
    checkoutState.key === key ? checkoutState : {};
  const { name, phone, address } = user;
  const busy = saving || checkingOut;
  const total = items.reduce((sum, item) => sum + subtotal(item), 0n);
  const maxQuantity = userId ? 2_147_483_647 : Number.MAX_SAFE_INTEGER;
  const hasItems = !isLoading && !loadError && items.length > 0;
  const keyword = search.trim().toLowerCase();
  const visibleItems = keyword
    ? items.filter(({ name, categoryName }) =>
        `${name} ${categoryName}`.toLowerCase().includes(keyword),
      )
    : items;

  function checkout() {
    if (busy || !phone || !address) return;
    dispatch(
      checkoutRequested({
        key,
        onSuccess: (redirectUrl) => window.location.assign(redirectUrl),
      }),
    );
  }

  return (
    <section
      className="page-shell pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20 lg:pt-16"
      aria-busy={busy}
    >
      {error && <Status tone="error">{error}</Status>}

      <div
        className={
          hasItems
            ? "grid items-start gap-6 tablet:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8"
            : "grid"
        }
      >
        <div className="min-w-0">
          <TableDetailLayout
            caption="Produk di keranjang"
            propsLeft={
              hasItems && <h2 className="text-xl font-semibold">Produk</h2>
            }
            searchProps={{
              value: search,
              onChange: setSearch,
              label: "Cari produk di keranjang",
              disabled: !hasItems,
            }}
            rows={visibleItems}
            view="card"
            showViewToggle={false}
            cardGridClassName="lg:grid-cols-1"
            renderCard={(item) => (
              <CartItemCard
                item={item}
                busy={busy}
                maxQuantity={maxQuantity}
                onAdjust={(delta) =>
                  dispatch(
                    updateCartItem({ item, quantity: item.quantity + delta }),
                  )
                }
                onRemove={() => dispatch(deleteCartItem(item))}
              />
            )}
            loading={isLoading}
            loadingText="Memuat keranjang…"
            error={loadError}
            onRetry={() => dispatch(getCart())}
            emptyContent={
              <Card className="pt-0 text-center">
                <CardHeader>
                  <CardTitle>
                    {hasItems
                      ? "Produk tidak ditemukan di keranjang."
                      : "Keranjang masih kosong."}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {hasItems ? (
                    <Button
                      variant="outline"
                      type="button"
                      className="min-h-11"
                      onClick={() => setSearch("")}
                    >
                      Hapus pencarian
                    </Button>
                  ) : (
                    <Button asChild variant="outline" className="min-h-11">
                      <Link to={routes.product.index}>Lihat koleksi</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            }
          />
        </div>

        {hasItems && (
          <Card className="pt-0">
            <CardHeader>
              <CardTitle>Ringkasan pesanan</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 break-anywhere text-lg font-bold">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <Separator className="bg-outline" />
              <div className="grid gap-2">
                <h3 className="font-medium">Pengiriman</h3>
                {phone && address ? (
                  <div className="break-words text-sm">
                    <p>
                      {name} · {phone}
                    </p>
                    <p className="whitespace-pre-wrap text-muted">{address}</p>
                    <Link
                      className="font-semibold underline underline-offset-4"
                      to={routes.profile}
                    >
                      Ubah alamat di profil
                    </Link>
                  </div>
                ) : (
                  <Link
                    className="break-anywhere text-sm font-semibold underline underline-offset-4"
                    to={routes.profile}
                  >
                    Lengkapi nomor telepon dan alamat di profil
                  </Link>
                )}
              </div>
              {checkoutError && <Status tone="error">{checkoutError}</Status>}
              <Button
                type="button"
                className="min-h-11 w-full"
                disabled={busy || !phone || !address}
                onClick={checkout}
              >
                {checkingOut ? "Membuka Midtrans…" : "Bayar dengan Midtrans"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
