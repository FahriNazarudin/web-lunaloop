import { adminControl, dropdown, menuItem, navControl } from "./styles";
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
          !name
            ? `${adminControl} w-11`
            : showLinks
              ? `${navControl} gap-2 px-2 tablet:px-3`
              : `${navControl} w-full !justify-start gap-2 px-3`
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
        className={`${dropdown} min-w-40 [position-area:bottom_span-left]`}
        popover="auto"
        aria-label={labels.menu}
      >
        {showLinks ? (
          <>
            <NavLink
              to={admin ? routes.admin.index : routes.profile}
              className={`${menuItem} aria-[current=page]:bg-primary aria-[current=page]:text-on-primary`}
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
                className={`${menuItem} aria-[current=page]:bg-primary aria-[current=page]:text-on-primary`}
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
          className={`${menuItem} disabled:opacity-50`}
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
