import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  LayoutGrid,
  MoonStar,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import { useId, useState } from "react";
import { Link, NavLink } from "react-router";
import { routes } from "../../utils/routes";

const links = [
  { label: "Dashboard", to: routes.admin.index, Icon: LayoutGrid, end: true },
  { label: "Product", to: routes.admin.products, Icon: ShoppingBag },
  { label: "Pesanan", to: routes.admin.payment, Icon: CreditCard },
  { label: "Customer", to: routes.admin.customer, Icon: UsersRound },
];

export default function AdminSidebar() {
  const [expanded, setExpanded] = useState(false);
  const navId = useId();
  const ToggleIcon = expanded ? ArrowLeft : ArrowRight;

  return (
    <aside
      className={`admin-sidebar${expanded ? " admin-sidebar-expanded" : ""}`}
    >
      <div className="admin-sidebar-header">
        <Link
          to={routes.admin.index}
          className="admin-brand"
          aria-label="LunaLoop Admin"
        >
          <MoonStar aria-hidden="true" size={22} />
          <span className="admin-sidebar-label" aria-hidden="true">
            lunaloop.
          </span>
        </Link>
        <button
          className="admin-sidebar-toggle"
          type="button"
          aria-label={expanded ? "Tutup sidebar" : "Buka sidebar"}
          aria-expanded={expanded}
          aria-controls={navId}
          onClick={() => setExpanded((open) => !open)}
        >
          <ToggleIcon aria-hidden="true" size={18} />
        </button>
      </div>
      <nav id={navId} aria-label="Navigasi admin">
        {links.map(({ label, to, Icon, end }) => (
          <NavLink key={to} to={to} end={end} aria-label={label}>
            <Icon aria-hidden="true" size={19} strokeWidth={1.7} />
            <span className="admin-sidebar-label" aria-hidden="true">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
