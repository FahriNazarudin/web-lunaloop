import { useTranslation } from "react-i18next";
import { ClipboardCheck, ClipboardList, House, UsersRound } from "lucide-react";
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
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { routes } from "../../utils/routes";

const links = [
  { label: "admin.dashboard", to: routes.admin.index, Icon: House, end: true },
  { label: "admin.products", to: routes.admin.products, Icon: ClipboardList },
  { label: "orders.title", to: routes.admin.orders, Icon: ClipboardCheck },
  { label: "admin.customers", to: routes.admin.customer, Icon: UsersRound },
];

export default function AdminSidebar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();

  function closeMobileSidebar() {
    setOpenMobile(false);
  }

  return (
    <Sidebar
      collapsible="icon"
      className="admin-sidebar border-r border-outline [&[data-mobile=true]>button]:hidden"
    >
      <SidebarHeader className="flex-row items-center justify-between px-6 pt-6 pb-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Link
          to={routes.admin.index}
          className="flex min-w-0 items-center gap-2 group-data-[collapsible=icon]:hidden"
          onClick={closeMobileSidebar}
        >
          <img
            src="/images/wordmark-small.svg"
            alt="LunaLoop"
            width={143}
            height={20}
            className="min-w-0"
          />
          <span className="text-xs font-semibold">Admin</span>
        </Link>
        <SidebarTrigger className="size-11 shrink-0 rounded-full border border-sidebar-border hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-sidebar-ring" />
      </SidebarHeader>
      <SidebarContent className="group-data-[collapsible=icon]:overflow-auto">
        <SidebarGroup className="px-6 pt-6 group-data-[collapsible=icon]:px-0">
          <SidebarGroupContent>
            <nav aria-label={t("admin.navigation")}>
              <SidebarMenu>
                {links.map(({ label, to, Icon, end = false }) => (
                  <SidebarMenuItem
                    key={to}
                    className="group-data-[collapsible=icon]:mx-auto"
                  >
                    <SidebarMenuButton
                      asChild
                      isActive={Boolean(matchPath({ path: to, end }, pathname))}
                      tooltip={t(label)}
                      className="h-11 gap-2 rounded-xl px-4 font-semibold data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground group-data-[collapsible=icon]:!size-11 group-data-[collapsible=icon]:justify-center [&>svg]:size-4"
                    >
                      <NavLink
                        to={to}
                        end={end}
                        aria-label={t(label)}
                        onClick={closeMobileSidebar}
                      >
                        <Icon aria-hidden="true" strokeWidth={1.7} />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {t(label)}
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
