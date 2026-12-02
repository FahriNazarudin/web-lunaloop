import { useEffect, useState } from "react";
import { ShoppingBag, UsersRound } from "lucide-react";
import axiosInstance from "../../api-backend/axios-instance";

const formatCount = new Intl.NumberFormat("id-ID");

export default function AdminDashboard() {
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    axiosInstance
      .get("/admin/dashboard", { requiresAuth: true, signal })
      .then((data) => {
        if (!signal.aborted) setCounts(data);
      })
      .catch((failure) => {
        if (!signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [attempt]);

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
            onClick={() => {
              setError("");
              setAttempt((current) => current + 1);
            }}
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
