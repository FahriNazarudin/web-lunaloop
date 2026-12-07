import RequireSession from "../../components/layout/require-session";
import CartContent from "../../shared/cart/content";

export default function CartPage() {
  return (
    <RequireSession customer>
      <CartContent />
    </RequireSession>
  );
}
