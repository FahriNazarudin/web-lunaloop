import { useTranslation } from "react-i18next";
import { floatingBackground } from "@/components/layout/navbar/styles";
import { Link, Outlet, useNavigation } from "react-router";
import { SidebarProvider } from "@/components/ui/sidebar";
import AdminHeading from "./admin-heading";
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
        className="bg-paper text-ink print:has-[#receipt]:block print:has-[#receipt]:min-h-0 print:[&:has(#receipt)>:not(:has(main))]:hidden print:[&:has(#receipt)_header]:hidden"
        style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3.5rem" }}
      >
        <a
          className="[&:not(:focus)]:-translate-y-[150%] absolute left-3 top-1 z-30 bg-paper p-3"
          href="#admin-content"
        >
          {t("common.skip")}
        </a>
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-sidebar-border bg-paper text-sidebar-foreground">
            <div className="mx-auto grid min-h-16 max-w-screen-2xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3 pt-2 sm:px-5 md:px-gutter md:py-2">
              <Link
                to={routes.admin.index}
                className={`${floatingBackground} inline-flex min-h-11 min-w-0 items-center justify-self-start gap-3 px-2 md:hidden`}
              >
                <img
                  src="/images/wordmark-small.svg"
                  alt="LunaLoop"
                  width={143}
                  height={20}
                  className="min-w-0 w-24 sm:w-auto"
                />
                <span className="hidden text-sm font-semibold sm:inline">
                  Admin
                </span>
              </Link>
              <AdminHeading />
              <AdminAccount />
            </div>
          </header>
          <main
            id="admin-content"
            className="print:has-[#receipt]:!p-0 mx-auto w-full max-w-screen-2xl scroll-mt-28 md:scroll-mt-16 px-5 py-6 md:px-gutter md:py-8 [&_tr:hover]:bg-transparent"
            aria-busy={navigation.state === "loading"}
          >
            <Outlet />
          </main>
        </div>
      </SidebarProvider>
    </RequireSession>
  );
}
