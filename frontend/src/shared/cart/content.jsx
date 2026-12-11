import { Minus, Plus, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router";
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
  const label = `${item.name} variasi ${item.categoryName}`;

  return (
    <div
      className="inline-flex max-w-full items-center rounded-full border border-outline text-center text-sm tabular-nums"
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

function CartItemCard({
  item,
  selected,
  busy,
  maxQuantity,
  onSelect,
  onAdjust,
  onRemove,
}) {
  return (
    <article className="grid grid-cols-[1.375rem_4rem_minmax(0,1fr)_2.75rem] items-start gap-2 rounded-panel border border-outline p-4 tablet:grid-cols-[1.375rem_5rem_minmax(0,1fr)_auto_2.75rem] tablet:items-center tablet:gap-4">
      <label className="grid cursor-pointer place-items-center pt-1 tablet:pt-0">
        <input
          type="checkbox"
          className="size-5 cursor-pointer accent-primary"
          checked={selected}
          disabled={busy}
          onChange={(event) => onSelect(event.target.checked)}
        />
        <span className="sr-only">
          Pilih {item.name} variasi {item.categoryName} untuk dibayar
        </span>
      </label>
      <div className="aspect-[4/5] overflow-hidden rounded-xl bg-photo-surface">
        {item.imageUri && (
          <img className="size-full object-cover" src={item.imageUri} alt="" />
        )}
      </div>
      <div className="min-w-0 break-anywhere">
        <h2 className="font-semibold">
          <Link
            className="hover:underline"
            to={productDetailPath(item.productId)}
          >
            {item.name}
          </Link>
        </h2>
        <p className="mt-1 text-xs text-muted">
          {item.categoryName} · {formatPrice(item.price)}
        </p>
        <p className="mt-1 text-sm font-semibold text-primary">
          <span className="hidden tablet:inline">Subtotal: </span>
          {formatPrice(subtotal(item))}
        </p>
      </div>
      <div className="col-span-4 row-start-2 justify-self-end tablet:col-span-1 tablet:row-start-1 tablet:col-start-4">
        <QuantityControl
          item={item}
          saving={busy}
          maxQuantity={maxQuantity}
          onAdjust={onAdjust}
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="col-start-4 row-start-1 size-11 text-error-text tablet:col-start-5"
        aria-label={`Hapus ${item.name} variasi ${item.categoryName}`}
        disabled={busy}
        onClick={onRemove}
      >
        <Trash2 size={17} aria-hidden="true" />
      </Button>
    </article>
  );
}

export default function CartContent() {
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(null);
  const { state: purchase } = useLocation();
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
  const checkingOut = checkoutState.loading;
  const checkoutError = checkoutState.key === key ? checkoutState.error : null;
  const { name, phone, address } = user;
  const busy = saving || checkingOut;
  const purchaseItem = purchase?.productId
    ? items.find(
        (item) =>
          item.productId === purchase.productId &&
          item.categoryId === purchase.categoryId,
      )
    : null;
  const selectedIds =
    selection ?? new Set(purchaseItem ? [purchaseItem.id] : []);
  const selectedItems = items.filter(({ id }) => selectedIds.has(id));
  const total = selectedItems.reduce((sum, item) => sum + subtotal(item), 0n);
  const maxQuantity = userId ? 2_147_483_647 : Number.MAX_SAFE_INTEGER;
  const loading = userId !== user.id || isLoading;
  const hasItems = !loading && !loadError && items.length > 0;
  const keyword = search.trim().toLowerCase();
  const visibleItems = keyword
    ? items.filter(({ name, categoryName }) =>
        `${name} ${categoryName}`.toLowerCase().includes(keyword),
      )
    : items;

  function selectItem(id, checked) {
    setSelection((current) => {
      const next = new Set(current ?? selectedIds);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  const canCheckout =
    hasItems && !busy && selectedItems.length > 0 && Boolean(phone && address);

  function checkout() {
    if (!canCheckout) return;
    dispatch(
      checkoutRequested({
        key,
        itemIds: selectedItems.map(({ id }) => id),
        onSuccess: (redirectUrl) => window.location.assign(redirectUrl),
      }),
    );
  }

  return (
    <section className="shop-container shop-page" aria-busy={busy}>
      <header className="mb-6 tablet:mb-8">
        <h1 className="shop-heading">Keranjang</h1>
        <p className="mt-1 hidden text-sm text-muted tablet:block">
          Pilih cover raket yang ingin kamu beli sebelum pembayaran
        </p>
      </header>
      {error && <Status tone="error">{error}</Status>}

      <div
        className={
          hasItems
            ? "grid items-start gap-6 tablet:grid-cols-[minmax(0,2.07fr)_minmax(0,1fr)] tablet:gap-8"
            : "grid"
        }
      >
        <div className="min-w-0">
          {hasItems && (
            <div className="catalog-search mb-4">
              <Search
                className="pointer-events-none absolute left-4 top-3.5 text-muted"
                size={20}
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Cari produk di keranjang"
                placeholder="Cari produk di keranjang..."
                className="h-12 w-full rounded-full border border-outline bg-white pl-11 pr-4 text-sm placeholder:text-muted"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          )}
          <TableDetailLayout
            caption="Produk di keranjang"
            rows={visibleItems}
            view="card"
            showViewToggle={false}
            cardGridClassName="lg:grid-cols-1"
            renderCard={(item) => (
              <CartItemCard
                item={item}
                selected={selectedIds.has(item.id)}
                busy={busy}
                maxQuantity={maxQuantity}
                onSelect={(checked) => selectItem(item.id, checked)}
                onAdjust={(delta) =>
                  dispatch(
                    updateCartItem({ item, quantity: item.quantity + delta }),
                  )
                }
                onRemove={() => dispatch(deleteCartItem(item))}
              />
            )}
            loading={loading}
            loadingText="Memuat keranjang…"
            error={loadError}
            onRetry={() => dispatch(getCart())}
            emptyContent={
              <Card className="grid min-h-[21rem] content-center pt-0 text-center shadow-none">
                <CardHeader>
                  <ShoppingCart
                    className="mx-auto mb-2 size-9 text-primary"
                    aria-hidden="true"
                  />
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
                    <div className="mx-auto grid max-w-xs gap-2 tablet:flex tablet:max-w-none tablet:justify-center">
                      <Button asChild className="min-h-12 rounded-full">
                        <Link to={routes.product.index}>Jelajahi koleksi</Link>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        className="min-h-12 rounded-full border-primary text-primary"
                      >
                        <Link to={routes.home}>Kembali ke beranda</Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            }
          />
        </div>

        {hasItems && (
          <Card className="bg-tinted-surface pt-0 shadow-none tablet:bg-paper">
            <CardHeader>
              <CardTitle>Ringkasan belanja</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div aria-live="polite" className="grid gap-1">
                <p className="text-sm text-muted">
                  {selectedItems.length
                    ? `${selectedItems.length} item dipilih`
                    : "Pilih produk yang ingin dibayar."}
                </p>
                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 break-anywhere text-lg font-bold">
                  <span>Total pembayaran</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>
              <Separator className="bg-outline" />
              <div className="grid gap-2">
                <h3 className="font-medium">Alamat pengiriman</h3>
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
                className="min-h-12 w-full rounded-full"
                disabled={!canCheckout}
                onClick={checkout}
              >
                {checkingOut ? "Loading" : "Bayar sekarang"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
