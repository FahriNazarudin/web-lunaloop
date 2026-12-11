import { ClipboardCheck, ClipboardList, House, UsersRound } from "lucide-react";
import { Link, matchPath, NavLink, useLocation } from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import AdminAccount from "./admin-account";
import { routes } from "../../utils/routes";

const links = [
  { label: "Dashboard", to: routes.admin.index, Icon: House, end: true },
  { label: "Produk", to: routes.admin.products, Icon: ClipboardList },
  { label: "Pesanan", to: routes.admin.orders, Icon: ClipboardCheck },
  { label: "Pelanggan", to: routes.admin.customer, Icon: UsersRound },
];

export default function AdminSidebar() {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();

  function closeMobileSidebar() {
    setOpenMobile(false);
  }

  return (
    <Sidebar
      collapsible="offcanvas"
      className="admin-sidebar border-r border-outline"
    >
      <SidebarHeader className="px-6 pt-6 pb-0">
        <Link
          to={routes.admin.index}
          className="flex items-center gap-4"
          onClick={closeMobileSidebar}
        >
          <img
            src="/images/wordmark-small.svg"
            alt="LunaLoop"
            width={143}
            height={20}
          />
          <span className="text-xs font-semibold">Admin</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-6 pt-6">
          <SidebarGroupContent>
            <nav aria-label="Navigasi admin">
              <SidebarMenu>
                {links.map(({ label, to, Icon, end = false }) => (
                  <SidebarMenuItem
                    key={to}
                    className="group-data-[collapsible=icon]:mx-auto"
                  >
                    <SidebarMenuButton
                      asChild
                      isActive={Boolean(matchPath({ path: to, end }, pathname))}
                      tooltip={label}
                      className="h-11 gap-2 rounded-xl px-4 font-semibold data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground [&>svg]:size-4"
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
      <SidebarFooter className="mx-6 border-t border-outline px-0 py-4">
        <AdminAccount />
      </SidebarFooter>
    </Sidebar>
  );
}
