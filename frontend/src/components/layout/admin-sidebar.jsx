import {
  CreditCard,
  LayoutGrid,
  MoonStar,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import { Link, matchPath, NavLink, useLocation } from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { routes } from "../../utils/routes";

const links = [
  { label: "Dashboard", to: routes.admin.index, Icon: LayoutGrid, end: true },
  { label: "Produk", to: routes.admin.products, Icon: ShoppingBag },
  { label: "Pesanan", to: routes.admin.orders, Icon: CreditCard },
  { label: "Pelanggan", to: routes.admin.customer, Icon: UsersRound },
];

export default function AdminSidebar() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();

  function closeMobileSidebar() {
    setOpenMobile(false);
  }

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="px-3 pt-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              tooltip="LunaLoop Admin"
              className="min-h-11 group-data-[collapsible=icon]:!size-11 group-data-[collapsible=icon]:justify-center"
            >
              <Link
                to={routes.admin.index}
                aria-label="LunaLoop Admin"
                onClick={closeMobileSidebar}
              >
                <MoonStar className="text-primary" aria-hidden="true" />
                <span className="text-xl tracking-tight group-data-[collapsible=icon]:hidden">
                  lunaloop.
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-3">
          <SidebarGroupContent>
            <nav aria-label="Navigasi admin">
              <SidebarMenu>
                {links.map(({ label, to, Icon, end = false }) => (
                  <SidebarMenuItem key={to}>
                    <SidebarMenuButton
                      asChild
                      isActive={Boolean(matchPath({ path: to, end }, pathname))}
                      tooltip={label}
                      className="min-h-11 group-data-[collapsible=icon]:!size-11 group-data-[collapsible=icon]:justify-center"
                    >
                      <NavLink
                        to={to}
                        end={end}
                        aria-label={label}
                        onClick={closeMobileSidebar}
                      >
                        <Icon aria-hidden="true" strokeWidth={1.7} />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {label}
                        </span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
