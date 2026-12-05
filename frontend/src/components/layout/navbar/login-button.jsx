import { ChevronDown } from "lucide-react";
import { Link } from "react-router";
import { routes } from "../../../utils/routes";

function closeLoginMenu(event) {
  event.currentTarget.closest("[popover]").hidePopover();
}

export default function LoginButton() {
  return (
    <>
      <button
        type="button"
        className="store-nav-control store-nav-account gap-1 tablet:gap-2.5"
        popoverTarget="nav-account"
      >
        Login
        <ChevronDown
          aria-hidden="true"
          size={15}
          className="store-nav-chevron"
        />
      </button>
      <div
        id="nav-account"
        className="store-nav-panel shop-theme min-w-36"
        popover="auto"
        aria-label="Login"
      >
        <Link
          to={routes.auth.login}
          className="store-nav-item"
          onClick={closeLoginMenu}
        >
          Login
        </Link>
        <Link
          to={routes.auth.register}
          className="store-nav-item"
          onClick={closeLoginMenu}
        >
          Sign up
        </Link>
      </div>
    </>
  );
}
