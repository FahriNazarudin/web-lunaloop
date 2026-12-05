import { Outlet, useNavigation } from "react-router";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AdminAccount from "../../components/layout/admin-account";
import AdminSidebar from "../../components/layout/admin-sidebar";
import RequireSession from "../../components/layout/require-session";

export default function AdminPage() {
  const navigation = useNavigation();
  return (
    <RequireSession admin>
      <SidebarProvider
        className="bg-paper text-ink"
        style={{
          "--sidebar-width": "clamp(12rem, 19vw, 15rem)",
          "--sidebar-width-icon": "4.5rem",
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
          <header className="flex items-center justify-between gap-3 border-b border-outline bg-surface px-5 py-2 admin-wide:px-8 lg:px-12">
            <SidebarTrigger className="size-11" />
            <AdminAccount />
          </header>
          <main
            id="admin-content"
            className="mx-auto w-full max-w-screen-2xl px-5 py-6 admin-wide:p-8 lg:p-12"
            aria-busy={navigation.state === "loading"}
          >
            <Outlet />
          </main>
        </div>
      </SidebarProvider>
    </RequireSession>
  );
}
