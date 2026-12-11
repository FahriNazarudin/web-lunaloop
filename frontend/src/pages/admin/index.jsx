import { Link, Outlet, useNavigation } from "react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AdminSidebar from "../../components/layout/admin-sidebar";
import RequireSession from "../../components/layout/require-session";
import { routes } from "../../utils/routes";

export default function AdminPage() {
  const navigation = useNavigation();
  return (
    <RequireSession admin>
      <SidebarProvider
        className="shop-theme admin-theme text-ink"
        style={{ "--sidebar-width": "16rem" }}
      >
        <a
          className="skip-link absolute left-3 top-1 z-20 bg-paper p-3"
          href="#admin-content"
        >
          Langsung ke konten
        </a>
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-outline bg-paper px-5 md:hidden">
            <Link
              to={routes.admin.index}
              className="inline-flex min-h-11 items-center gap-3"
            >
              <img
                src="/images/wordmark-small.svg"
                alt="LunaLoop"
                width={143}
                height={20}
              />
              <span className="text-sm font-semibold">Admin</span>
            </Link>
            <SidebarTrigger className="shop-round" aria-label="Menu admin" />
          </header>
          <main
            id="admin-content"
            className="mx-auto w-full max-w-screen-2xl px-5 py-6 md:px-[var(--gutter)] md:py-8"
            aria-busy={navigation.state === "loading"}
          >
            <Outlet />
          </main>
        </div>
      </SidebarProvider>
    </RequireSession>
  );
}
