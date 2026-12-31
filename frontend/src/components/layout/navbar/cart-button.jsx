import { roundedControl } from "./styles";
import { useTranslation } from "react-i18next";
import { ShoppingCart } from "lucide-react";
import { useSelector } from "react-redux";
import { selectCartCount } from "@/store/cart/selector";
import { NavLink } from "react-router";
import { routes } from "../../../utils/routes";

export default function CartButton() {
  const { t } = useTranslation();
  const count = useSelector(selectCartCount);

  return (
    <NavLink
      to={routes.cart}
      end
      className={`${roundedControl} w-11`}
      aria-label={count ? t("nav.itemCount", { count }) : t("nav.cart")}
    >
      <ShoppingCart
        data-cart-animation-target
        className="size-[18px]"
        aria-hidden="true"
      />
      {count ? (
        <span
          className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-control-text px-1 text-xs font-bold tabular-nums text-paper"
          aria-hidden="true"
        >
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </NavLink>
  );
}
