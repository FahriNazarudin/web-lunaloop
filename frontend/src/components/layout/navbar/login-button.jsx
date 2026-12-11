import { ChevronDown, UserRound } from "lucide-react";
import { Link } from "react-router";
import { routes } from "../../../utils/routes";

function closeLoginMenu(event) {
  event.currentTarget.closest("[popover]").hidePopover();
}

export default function LoginButton({
  label = "Login",
  signIn = "Login",
  register = "Sign up",
}) {
  return (
    <>
      <button
        type="button"
        className="store-nav-control gap-2"
        popoverTarget="nav-account"
      >
        <UserRound size={18} aria-hidden="true" />
        {label}
        <ChevronDown
          aria-hidden="true"
          size={16}
          className="store-nav-chevron"
        />
      </button>
      <div
        id="nav-account"
        className="store-nav-panel shop-theme min-w-36"
        popover="auto"
        aria-label={label}
      >
        <Link
          to={routes.auth.login}
          className="store-nav-item"
          onClick={closeLoginMenu}
        >
          {signIn}
        </Link>
        <Link
          to={routes.auth.register}
          className="store-nav-item"
          onClick={closeLoginMenu}
        >
          {register}
        </Link>
      </div>
    </>
  );
}
