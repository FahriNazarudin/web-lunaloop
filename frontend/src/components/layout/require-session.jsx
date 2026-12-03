import { Navigate, useLocation } from "react-router";
import { useSelector } from "react-redux";
import { routes } from "../../utils/routes";

export default function RequireSession({ children, admin = false }) {
  const {
    session: { user, loading, error },
  } = useSelector((state) => state.auth);
  const { pathname } = useLocation();
  if (loading)
    return (
      <p className="shell content-page" role="status">
        Memuat akun…
      </p>
    );
  if (error)
    return (
      <div className="shell content-page">
        <p className="message message-error" role="alert">
          {error}
        </p>
        <button
          className="button button-outline"
          onClick={() => window.location.reload()}
        >
          Coba lagi
        </button>
      </div>
    );
  if (!user)
    return (
      <Navigate to={routes.auth.login} state={{ from: pathname }} replace />
    );
  if (admin && user.role !== "admin")
    return <Navigate to={routes.profile} replace />;
  return children;
}
