import { LayoutDashboard, LogOut, ShieldUser, UserRound } from "lucide-react";
import { useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { authRequested } from "../../../store/auth/actions";
import { routes } from "../../../utils/routes";
import { statusClasses } from "../../common/status";

export default function AccountButton({ role, labels }) {
  const id = useId();
  const dispatch = useDispatch();
  const request = useSelector((state) => state.auth.request);
  const admin = role === "admin";
  const AccountIcon = admin ? ShieldUser : UserRound;
  const DestinationIcon = admin ? LayoutDashboard : UserRound;
  const loggingOut = request.id === id && request.pending;
  const error = request.id === id && request.error;

  return (
    <>
      <button
        type="button"
        className="store-nav-control store-nav-icon"
        aria-label={labels.menu}
        popoverTarget={id}
      >
        <AccountIcon aria-hidden="true" size={19} />
      </button>
      <div
        id={id}
        className="store-nav-panel shop-theme min-w-40"
        popover="auto"
        aria-label={labels.menu}
      >
        <Link
          to={admin ? routes.admin.index : routes.profile}
          className="store-nav-item"
          onClick={(event) =>
            event.currentTarget.closest("[popover]").hidePopover()
          }
        >
          <DestinationIcon aria-hidden="true" size={17} />
          {admin ? labels.dashboard : labels.profile}
        </Link>
        <button
          type="button"
          className="store-nav-item disabled:opacity-50"
          disabled={request.pending}
          onClick={() => dispatch(authRequested({ id, mode: "logout" }))}
        >
          <LogOut aria-hidden="true" size={17} />
          {loggingOut ? labels.pending : labels.logout}
        </button>
        {error && (
          <p className={`${statusClasses("error")} !mb-0 mt-1`} role="alert">
            {error}
          </p>
        )}
      </div>
    </>
  );
}
