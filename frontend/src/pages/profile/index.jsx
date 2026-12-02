import RequireSession from "../../components/layout/require-session";
import ProfileContent from "../../shared/profile";

export default function ProfilePage() {
  return (
    <RequireSession>
      <ProfileContent />
    </RequireSession>
  );
}
