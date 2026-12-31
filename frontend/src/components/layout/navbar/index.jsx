import {
  floatingBackground,
  mobileLink,
  roundedControl,
  panel,
} from "./styles";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Menu, X } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/auth/selector";
import { Link, NavLink } from "react-router";
import { routes } from "../../../utils/routes";
import AccountButton from "./account-button";
import CartButton from "./cart-button";
import LanguageButton from "./language-button";
import LoginButton from "./login-button";

const navbarRow =
  "relative mx-auto flex min-h-header w-full max-w-screen-2xl items-center px-5 py-2 [--panel-right:max(1.25rem,(100%-96rem)/2+1.25rem)]";

function Brand({ label, floating = false }) {
  return (
    <Link
      to={routes.home}
      className={`inline-flex min-h-11 min-w-0 w-fit items-center ${floating ? `${floatingBackground} -mx-3 px-3` : ""}`}
    >
      <picture className="min-w-0">
        <source media="(min-width: 721px)" srcSet="/images/wordmark.svg" />
        <img
          src="/images/wordmark-small.svg"
          width={143}
          height={20}
          alt={`LunaLoop, ${label}`}
          className="h-auto w-[143px] max-w-full tablet:w-[172px]"
        />
      </picture>
    </Link>
  );
}

function NavigationLinks({ className, copy, onClick }) {
  return (
    <>
      <NavLink to={routes.home} end className={className} onClick={onClick}>
        {copy.home}
      </NavLink>
      <NavLink
        to={routes.product.index}
        className={className}
        onClick={onClick}
      >
        {copy.collection}
      </NavLink>
    </>
  );
}

export function AuthNavbar({ floating = false }) {
  const { t } = useTranslation();
  const copy = t("nav", { returnObjects: true });

  return (
    <header
      className={
        floating ? "sticky top-0 z-30" : "border-b border-outline bg-paper"
      }
    >
      <div className={`${navbarRow} justify-between gap-2`}>
        <Brand label={copy.home} floating={floating} />
        <LanguageButton />
      </div>
    </header>
  );
}

export default function Navbar({ thankYou = false }) {
  const { t } = useTranslation();
  const copy = t("nav", { returnObjects: true });
  const user = useSelector(selectCurrentUser);
  const [menuOpen, setMenuOpen] = useState(false);

  function closePanel(event) {
    event.currentTarget.closest("[popover]").hidePopover();
  }

  if (thankYou) {
    return (
      <header className="sticky top-0 z-30">
        <div className={`${navbarRow} justify-center tablet:justify-between`}>
          <Link
            className={`${floatingBackground} min-h-11 w-11 border border-outline text-control-text absolute left-5 grid place-items-center tablet:hidden`}
            to={routes.order.index}
            aria-label={copy.account.orders}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
          <span
            className={`${floatingBackground} -mx-3 px-3 py-2 font-semibold tablet:hidden`}
          >
            {t("orders.details")}
          </span>
          <div className="hidden tablet:block">
            <Brand label={copy.home} floating />
          </div>
          <Link
            className={`${floatingBackground} -mx-3 px-3 hidden py-2 text-sm font-semibold text-primary underline underline-offset-2 tablet:inline`}
            to={routes.order.index}
          >
            {t("nav.viewOrders")}
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-30 border-b border-outline bg-paper text-ink">
      <div className={`${navbarRow} gap-2 tablet:gap-8`}>
        <Brand label={copy.home} />
        <nav aria-label={copy.navigation} className="hidden gap-6 tablet:flex">
          <NavigationLinks
            copy={copy}
            className="hover:underline aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:decoration-2 inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold underline-offset-8"
          />
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1 compact:gap-2">
          {user?.role !== "admin" && <CartButton />}
          <LanguageButton compact />
          {user ? (
            <AccountButton
              role={user.role}
              labels={copy.account}
              name={user.name}
            />
          ) : (
            <LoginButton
              label={copy.accountLabel}
              signIn={copy.signIn}
              register={copy.register}
            />
          )}
          <button
            type="button"
            className={`${roundedControl} w-11 tablet:hidden`}
            popoverTarget="nav-menu"
            aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          >
            {menuOpen ? (
              <X aria-hidden="true" size={18} />
            ) : (
              <Menu aria-hidden="true" size={18} />
            )}
          </button>
          <nav
            id="nav-menu"
            aria-label={copy.navigation}
            className={`${panel} inset-x-gutter bottom-auto top-[calc(var(--store-header-height)+0.5rem)] max-h-[calc(100dvh-var(--store-header-height)-var(--gutter)-0.5rem)] w-auto max-w-full overflow-y-auto p-gutter tablet:hidden`}
            popover="auto"
            onToggle={(event) => setMenuOpen(event.newState === "open")}
          >
            <NavigationLinks
              copy={copy}
              className={mobileLink}
              onClick={closePanel}
            />
            <NavLink
              to={routes.about}
              className={mobileLink}
              onClick={closePanel}
            >
              {copy.about}
            </NavLink>
            <NavLink
              to={routes.contact}
              className={mobileLink}
              onClick={closePanel}
            >
              {copy.contact}
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
}
