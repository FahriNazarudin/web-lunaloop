import { Link, Outlet, useMatch, useNavigation } from "react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AdminAccount from "../../components/layout/admin-account";
import AdminSidebar from "../../components/layout/admin-sidebar";
import RequireSession from "../../components/layout/require-session";
import { cn } from "../../lib/utils";
import { routes } from "../../utils/routes";

export default function AdminPage() {
  const navigation = useNavigation();
  const dashboard = useMatch(routes.admin.index);
  return (
    <RequireSession admin>
      <SidebarProvider
        className={cn("text-ink", dashboard ? "bg-tinted-surface" : "bg-paper")}
        style={{
          "--sidebar-width": "clamp(12rem, 19vw, 15rem)",
          "--sidebar-width-icon": "4rem",
        }}
      >
        <a
          className="skip-link absolute left-3 top-1 z-20 bg-paper p-3"
          href="#admin-content"
        >
          Langsung ke konten
        </a>
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <header className="flex h-15 items-center justify-between gap-3 border-b border-outline bg-paper px-4 sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <SidebarTrigger className="size-11 shrink-0 md:hidden" />
              <Link
                to={routes.admin.index}
                aria-label="LunaLoop Admin"
                className="inline-flex min-h-11 min-w-0 items-center"
              >
                <img
                  src="/images/lunaloop-wordmark.webp"
                  alt="LunaLoop"
                  width={480}
                  height={67}
                  className="store-nav-brand h-auto w-24 sm:w-36"
                />
              </Link>
            </div>
            <AdminAccount />
          </header>
          <main
            id="admin-content"
            className={cn(
              "mx-auto w-full max-w-screen-2xl",
              dashboard
                ? "px-4 py-5 sm:p-6 xl:p-8"
                : "px-5 py-6 admin-wide:p-8 lg:p-12",
            )}
            aria-busy={navigation.state === "loading"}
          >
            <Outlet />
          </main>
        </div>
      </SidebarProvider>
    </RequireSession>
  );
}
