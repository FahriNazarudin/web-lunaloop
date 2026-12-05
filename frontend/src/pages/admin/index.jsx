import { Outlet, useNavigation } from "react-router";
import AdminAccount from "../../components/layout/admin-account";
import AdminSidebar from "../../components/layout/admin-sidebar";
import RequireSession from "../../components/layout/require-session";

export default function AdminPage() {
  const navigation = useNavigation();
  return (
    <RequireSession admin>
      <div className="flex min-h-screen flex-col bg-paper text-ink admin-wide:flex-row">
        <a
          className="skip-link absolute left-3 top-1 z-20 bg-paper p-3"
          href="#admin-content"
        >
          Langsung ke konten
        </a>
        <AdminSidebar />
        <div className="min-w-0 flex-1">
          <header className="flex justify-end border-b border-outline bg-surface px-5 py-2 admin-wide:px-8 lg:px-12">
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
      </div>
    </RequireSession>
  );
}
