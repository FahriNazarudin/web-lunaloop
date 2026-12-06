import { ClipboardCheck, ClipboardList, House, UsersRound } from "lucide-react";
import { matchPath, NavLink, useLocation } from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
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
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="h-16 shrink-0 flex-row items-center justify-between px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted group-data-[collapsible=icon]:hidden">
          Menu Utama
        </p>
        <SidebarTrigger className="hidden size-11 shrink-0 md:inline-flex" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-2 pt-3">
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
                      className="h-11 gap-3 rounded-xl px-3 group-data-[collapsible=icon]:!size-11 group-data-[collapsible=icon]:justify-center [&>svg]:size-5"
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
