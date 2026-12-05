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
  { label: "Produk", to: routes.admin.products, Icon: ShoppingBag },
  { label: "Pesanan", to: routes.admin.orders, Icon: CreditCard },
  { label: "Pelanggan", to: routes.admin.customer, Icon: UsersRound },
];

export default function AdminSidebar() {
  const [expanded, setExpanded] = useState(true);
  const navId = useId();
  const ToggleIcon = expanded ? ArrowLeft : ArrowRight;

  return (
    <aside
      className="admin-sidebar z-10 shrink-0 border-b border-outline bg-surface px-4 py-2 text-ink admin-wide:sticky admin-wide:top-0 admin-wide:min-h-screen admin-wide:self-start admin-wide:border-b-0 admin-wide:border-e admin-wide:px-3 admin-wide:py-5"
      data-collapsed={!expanded}
    >
      <div className="mb-1 flex items-center justify-between admin-wide:mb-6">
        <Link
          to={routes.admin.index}
          className="admin-sidebar-link flex min-h-12 items-center gap-3 px-3 text-xl font-medium tracking-tight"
          aria-label="LunaLoop Admin"
        >
          <MoonStar
            className="shrink-0 text-primary"
            aria-hidden="true"
            size={22}
          />
          <span className="admin-sidebar-label" aria-hidden="true">
            lunaloop.
          </span>
        </Link>
        <button
          className="absolute -right-4 top-6 hidden size-11 place-items-center rounded-control border border-outline bg-surface text-ink hover:bg-subtle admin-wide:grid"
          type="button"
          aria-label={expanded ? "Tutup sidebar" : "Buka sidebar"}
          aria-expanded={expanded}
          aria-controls={navId}
          onClick={() => setExpanded((open) => !open)}
        >
          <ToggleIcon aria-hidden="true" size={18} />
        </button>
      </div>
      <nav
        id={navId}
        aria-label="Navigasi admin"
        className="grid grid-cols-2 gap-1 admin-wide:grid-cols-1"
      >
        {links.map(({ label, to, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            className="admin-sidebar-link flex min-h-11 items-center gap-2 rounded-control p-2 text-sm hover:bg-tinted-surface admin-wide:gap-3 admin-wide:p-3"
          >
            <Icon
              className="shrink-0"
              aria-hidden="true"
              size={19}
              strokeWidth={1.7}
            />
            <span className="admin-sidebar-label" aria-hidden="true">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
