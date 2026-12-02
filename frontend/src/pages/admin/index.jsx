import RequireSession from "../../components/layout/require-session";
import AdminListContent from "../../shared/admin/list-content";

export default function AdminPage() {
  return (
    <RequireSession admin>
      <AdminListContent />
    </RequireSession>
  );
}
