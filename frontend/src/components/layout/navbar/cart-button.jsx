import { ReceiptText, ShoppingBag } from "lucide-react";
import { useSelector } from "react-redux";
import { NavLink, useMatch } from "react-router";
import { routes } from "../../../utils/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";

export default function CartButton({
  label,
  filledLabel,
  ordersLabel,
  language,
}) {
  const hasItems = useSelector((state) => state.cart.items.length > 0);
  const cartPage = useMatch(routes.cart);
  const ordersPage = useMatch({ path: routes.order.index, end: false });

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="store-nav-control store-nav-icon data-[active=true]:bg-subtle data-[state=open]:bg-subtle"
          data-active={Boolean(cartPage || ordersPage)}
          aria-label={hasItems ? filledLabel : label}
        >
          <ShoppingBag aria-hidden="true" size={18} />
          {hasItems && (
            <span
              className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary"
              aria-hidden="true"
            />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        lang={language}
        className="min-w-40"
      >
        <DropdownMenuGroup>
          <DropdownMenuItem
            asChild
            className="min-h-11 aria-[current=page]:bg-subtle"
          >
            <NavLink to={routes.cart} end>
              <ShoppingBag aria-hidden="true" size={17} />
              {label}
            </NavLink>
          </DropdownMenuItem>
          <DropdownMenuItem
            asChild
            className="min-h-11 aria-[current=page]:bg-subtle"
          >
            <NavLink to={routes.order.index}>
              <ReceiptText aria-hidden="true" size={17} />
              {ordersLabel}
            </NavLink>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
