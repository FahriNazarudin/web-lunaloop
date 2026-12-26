import { useTranslation } from "react-i18next";
import { Link, Outlet, useNavigation } from "react-router";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminAccount from "../../components/layout/admin-account";
import AdminSidebar from "../../components/layout/admin-sidebar";
import RequireSession from "../../components/layout/require-session";
import { routes } from "../../utils/routes";

export default function AdminPage() {
  const { t } = useTranslation();
  const navigation = useNavigation();

  return (
    <RequireSession admin>
      <SidebarProvider
        className="shop-theme admin-theme text-ink"
        style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3.5rem" }}
      >
        <a
          className="skip-link absolute left-3 top-1 z-20 bg-paper p-3"
          href="#admin-content"
        >
          {t("common.skip")}
        </a>
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <header className="admin-header sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b-2 border-sidebar-border bg-transparent px-3 text-sidebar-foreground sm:px-5 md:justify-end">
            <Link
              to={routes.admin.index}
              className="inline-flex min-h-11 min-w-0 items-center gap-3 px-2 md:hidden"
            >
              <img
                src="/images/wordmark-small.svg"
                alt="LunaLoop"
                width={143}
                height={20}
                className="w-24 sm:w-auto"
              />
              <span className="hidden text-sm font-semibold sm:inline">
                Admin
              </span>
            </Link>
            <AdminAccount />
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
