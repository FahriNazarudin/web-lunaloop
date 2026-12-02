import { Minus, Plus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { productImage } from "../api-backend/product-backend";
import { itemQuantityAdjusted, itemRemoved } from "../store/cart";
import { formatPrice } from "../utils/format-idr";

const subtotal = ({ price, quantity }) => BigInt(price) * BigInt(quantity);

function QuantityControl({ item, onAdjust }) {
  const label = `${item.name} kategori ${item.categoryName}`;

  return (
    <div className="cart-quantity" role="group" aria-label={`Jumlah ${label}`}>
      <button
        type="button"
        aria-label={`Kurangi jumlah ${label}`}
        disabled={item.quantity === 1}
        onClick={() => onAdjust(-1)}
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <span aria-live="polite">{item.quantity}</span>
      <button
        type="button"
        aria-label={`Tambah jumlah ${label}`}
        disabled={item.quantity === Number.MAX_SAFE_INTEGER}
        onClick={() => onAdjust(1)}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function Cart() {
  const items = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const total = items.reduce((sum, item) => sum + subtotal(item), 0n);

  return (
    <section className="shell content-page">
      <div className="section-heading catalog-heading">
        <h1>Keranjang</h1>
        <Link className="button button-outline" to="/products">
          Lihat koleksi
        </Link>
      </div>
      {items.length ? (
        <div className="narrow">
          <ul className="m-0 list-none p-0" role="list">
            {items.map((item) => (
              <li
                className="cart-item"
                key={`${item.productId}:${item.categoryId}`}
              >
                <img
                  className="aspect-square w-full object-cover"
                  src={productImage(item.productId)}
                  alt=""
                  width="96"
                  height="96"
                />
                <div className="min-w-0 break-words">
                  <h2 className="text-2xl">
                    <Link to={`/products/${item.productId}`}>{item.name}</Link>
                  </h2>
                  <div className="mt-1 text-sm text-muted">
                    {item.categoryName} · {formatPrice(item.price)} per unit
                  </div>
                  <QuantityControl
                    item={item}
                    onAdjust={(delta) =>
                      dispatch(
                        itemQuantityAdjusted({
                          productId: item.productId,
                          categoryId: item.categoryId,
                          delta,
                        }),
                      )
                    }
                  />
                </div>
                <div className="cart-item-actions">
                  <strong>{formatPrice(subtotal(item))}</strong>
                  <button
                    type="button"
                    className="text-link text-sm"
                    aria-label={`Hapus ${item.name} kategori ${item.categoryName}`}
                    onClick={() =>
                      dispatch(
                        itemRemoved({
                          productId: item.productId,
                          categoryId: item.categoryId,
                        }),
                      )
                    }
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap justify-between gap-x-4 text-lg font-semibold">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      ) : (
        <div className="empty-state">Keranjang masih kosong.</div>
      )}
    </section>
  );
}
