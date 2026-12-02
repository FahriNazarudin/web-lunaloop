import RequireSession from "../../components/layout/require-session";
import DashboardContent from "../../shared/dashboard";

export default function DashboardPage() {
  return (
    <RequireSession>
      <DashboardContent />
    </RequireSession>
  );
}
