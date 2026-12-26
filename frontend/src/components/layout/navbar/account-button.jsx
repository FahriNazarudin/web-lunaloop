import { useTranslation } from "react-i18next";
import { translateMessage } from "@/config/messages";
import {
  Check,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  ShieldUser,
  UserRound,
} from "lucide-react";
import { useId } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAuthRequest } from "@/store/auth/selector";
import { NavLink, useMatch } from "react-router";
import { authRequested } from "@/store/actions";
import { routes } from "../../../utils/routes";
import { statusClasses } from "../../common/status";

function closeMenu(event) {
  event.currentTarget.closest("[popover]").hidePopover();
}

export default function AccountButton({
  role,
  labels,
  name,
  showLinks = true,
}) {
  const { t } = useTranslation();
  const id = useId();
  const dispatch = useDispatch();
  const request = useSelector(selectAuthRequest);
  const admin = role === "admin";
  const ordersPage = useMatch({ path: routes.order.index, end: false });
  const AccountIcon = admin ? ShieldUser : UserRound;
  const DestinationIcon = admin ? LayoutDashboard : UserRound;
  const loggingOut = request.id === id && request.pending;
  const error = request.id === id && request.error;

  return (
    <>
      <button
        type="button"
        className={
          name ? "store-nav-control gap-2" : "store-nav-control store-nav-icon"
        }
        data-active={showLinks && !admin && Boolean(ordersPage)}
        aria-label={labels.menu}
        popoverTarget={id}
      >
        <AccountIcon aria-hidden="true" size={18} />
        {name && (
          <>
            {name}
            <ChevronDown aria-hidden="true" size={16} />
          </>
        )}
      </button>
      <div
        id={id}
        className="store-nav-panel store-nav-account-panel shop-theme min-w-40"
        popover="auto"
        aria-label={labels.menu}
      >
        {showLinks ? (
          <>
            <NavLink
              to={admin ? routes.admin.index : routes.profile}
              className="store-nav-item"
              onClick={closeMenu}
            >
              {({ isActive }) => (
                <>
                  <DestinationIcon aria-hidden="true" size={17} />
                  {admin ? labels.dashboard : labels.profile}
                  {isActive && (
                    <Check aria-hidden="true" size={16} className="ml-auto" />
                  )}
                </>
              )}
            </NavLink>
            {!admin && (
              <NavLink
                to={routes.order.index}
                className="store-nav-item"
                onClick={closeMenu}
              >
                {({ isActive }) => (
                  <>
                    <ReceiptText aria-hidden="true" size={17} />
                    {labels.orders}
                    {isActive && (
                      <Check aria-hidden="true" size={16} className="ml-auto" />
                    )}
                  </>
                )}
              </NavLink>
            )}
          </>
        ) : null}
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
            {translateMessage(t, error)}
          </p>
        )}
      </div>
    </>
  );
}
