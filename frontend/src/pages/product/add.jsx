import RequireSession from "../../components/layout/require-session";
import ProductAddContent from "../../shared/product/add-content";

export default function ProductAddPage() {
  return (
    <RequireSession admin>
      <ProductAddContent />
    </RequireSession>
  );
}
