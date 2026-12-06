import { ShoppingBag } from "lucide-react";
import { useSelector } from "react-redux";
import { NavLink } from "react-router";
import { routes } from "../../../utils/routes";

export default function CartButton({ label, filledLabel }) {
  const hasItems = useSelector((state) => state.cart.items.length > 0);

  return (
    <NavLink
      to={routes.cart}
      end
      className="store-nav-control store-nav-icon"
      aria-label={hasItems ? filledLabel : label}
    >
      <ShoppingBag data-cart-animation-target aria-hidden="true" size={18} />
      {hasItems ? (
        <span
          className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary"
          aria-hidden="true"
        />
      ) : null}
    </NavLink>
  );
}
