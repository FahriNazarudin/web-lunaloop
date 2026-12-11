import { ShoppingCart } from "lucide-react";
import { useSelector } from "react-redux";
import { NavLink } from "react-router";
import { routes } from "../../../utils/routes";

export default function CartButton({ label, filledLabel }) {
  const count = useSelector((state) => state.cart.items.length);

  return (
    <NavLink
      to={routes.cart}
      end
      className="store-nav-control store-nav-icon !px-2 !w-14"
      aria-label={count ? `${filledLabel}, ${count} item` : label}
    >
      <ShoppingCart
        data-cart-animation-target
        className="size-[18px] "
        aria-hidden="true"
      />
      {count ? (
        <span
          className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs text-on-primary"
          aria-hidden="true"
        >
          {count}
        </span>
      ) : null}
    </NavLink>
  );
}
