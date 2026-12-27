import { navControl } from "./styles";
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
      className={`${navControl} min-w-11 gap-1 px-2 tablet:px-3`}
      aria-label={count ? t("nav.itemCount", { count }) : t("nav.cart")}
    >
      <ShoppingCart
        data-cart-animation-target
        className="size-[18px]"
        aria-hidden="true"
      />
      {count ? (
        <span
          className="self-start pt-1 text-xs font-bold tabular-nums"
          aria-hidden="true"
        >
          {count}
        </span>
      ) : null}
    </NavLink>
  );
}
