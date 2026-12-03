import { useEffect, useId } from "react";
import { ShoppingBag, UsersRound } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getDashboard } from "../../store/admin";

const formatCount = new Intl.NumberFormat("id-ID");

export default function AdminDashboard() {
  const key = useId();
  const dispatch = useDispatch();
  const { dashboard } = useSelector((state) => state.admin);
  const { data: counts, error } = dashboard.key === key ? dashboard : {};

  useEffect(() => {
    dispatch(getDashboard(key));
  }, [dispatch, key]);

  return (
    <section>
      <div className="admin-page-heading">
        <h1>Dashboard</h1>
      </div>
      {error ? (
        <>
          <p className="message message-error" role="alert">
            {error}
          </p>
          <button
            className="admin-button"
            type="button"
            onClick={() => dispatch(getDashboard(key))}
          >
            Coba lagi
          </button>
        </>
      ) : counts ? (
        <div className="admin-stats">
          <article className="admin-stat admin-stat-customers">
            <div>
              <h2>Jumlah customer</h2>
              <UsersRound size={22} aria-hidden="true" />
            </div>
            <p>{formatCount.format(counts.customerCount)}</p>
          </article>
          <article className="admin-stat admin-stat-products">
            <div>
              <h2>Jumlah produk</h2>
              <ShoppingBag size={22} aria-hidden="true" />
            </div>
            <p>{formatCount.format(counts.productCount)}</p>
          </article>
        </div>
      ) : (
        <p role="status">Memuat ringkasan…</p>
      )}
    </section>
  );
}
