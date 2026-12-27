import { chevron, dropdown, menuItem, navControl } from "./styles";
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
        className={`${navControl} gap-2 px-2 tablet:px-3`}
        popoverTarget="nav-account"
      >
        <UserRound size={18} aria-hidden="true" />
        {label}
        <ChevronDown aria-hidden="true" size={16} className={chevron} />
      </button>
      <div
        id="nav-account"
        className={`${dropdown} min-w-36 [position-area:bottom_span-left]`}
        popover="auto"
        aria-label={label}
      >
        <Link
          to={routes.auth.login}
          className={menuItem}
          onClick={closeLoginMenu}
        >
          {signIn}
        </Link>
        <Link
          to={routes.auth.register}
          className={menuItem}
          onClick={closeLoginMenu}
        >
          {register}
        </Link>
      </div>
    </>
  );
}
