import { Outlet, useNavigation } from "react-router";
import AdminAccount from "../../components/layout/admin-account";
import AdminSidebar from "../../components/layout/admin-sidebar";
import RequireSession from "../../components/layout/require-session";
import "./admin.css";

export default function AdminPage() {
  const navigation = useNavigation();
  return (
    <RequireSession admin>
      <div className="admin-layout">
        <a className="skip-link" href="#admin-content">
          Langsung ke konten
        </a>
        <AdminSidebar />
        <div className="admin-workspace">
          <header className="admin-toolbar">
            <AdminAccount />
          </header>
          <main
            id="admin-content"
            className="admin-main"
            aria-busy={navigation.state === "loading"}
          >
            <Outlet />
          </main>
        </div>
      </div>
    </RequireSession>
  );
}
