import RequireSession from "../../components/layout/require-session";
import CartContent from "../../shared/cart";

export default function CartPage() {
  return (
    <RequireSession>
      <CartContent />
    </RequireSession>
  );
}
