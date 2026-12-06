import { statusClasses } from "../../components/common/status";
import Button from "../../components/common/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Field, FieldGroup, FieldLabel } from "../../components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MapPin, UserRound } from "lucide-react";
import { authRequested } from "../../store/auth/actions";
import RequireSession from "../../components/layout/require-session";
import { routes } from "../../utils/routes";

function ProfileContent() {
  const {
    session: { user },
    request,
  } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const admin = user.role === "admin";
  const shippingId = useId();
  const [edited, setEdited] = useState(false);
  const saving = request.id === shippingId && request.pending;
  const shippingError = request.id === shippingId && request.error;
  const saved = request.id === shippingId && !edited && request.message;

  function saveShipping(event) {
    event.preventDefault();
    if (request.pending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setEdited(false);
    dispatch(
      authRequested({ id: shippingId, mode: "shipping-profile", fields }),
    );
  }

  return (
    <section className="page-shell shop-theme max-w-5xl pb-12 pt-8 tablet:pb-16 tablet:pt-12 lg:pb-20">
      <h1 className="mb-6 text-4xl font-medium tracking-tight tablet:mb-8 tablet:text-5xl">
        Profil saya
      </h1>
      <div className="grid items-start gap-4 tablet:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] tablet:gap-6">
        <Card className="min-w-0 bg-paper pt-0">
          <CardHeader className="flex-row items-center gap-3">
            <UserRound
              className="shrink-0 text-muted"
              aria-hidden="true"
              size={20}
            />
            <CardTitle className="text-lg">Informasi akun</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6">
            <dl className="profile-details grid gap-3 text-sm">
              <div>
                <dt>Nama</dt>
                <dd className="font-medium">{user.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" to={routes.order.index}>
                Pesanan saya
              </Button>
              <Button
                variant="outline"
                to={admin ? routes.admin.index : routes.product.index}
              >
                {admin ? "Kelola produk" : "Jelajahi koleksi"}
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0 bg-paper pt-0">
          <CardHeader className="flex-row items-center gap-3">
            <MapPin
              className="shrink-0 text-muted"
              aria-hidden="true"
              size={20}
            />
            <CardTitle className="text-lg">Data pengiriman</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              key={user.id}
              className="grid gap-5"
              onSubmit={saveShipping}
              onChange={() => setEdited(true)}
            >
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor={`${shippingId}-phone`}>
                    Nomor telepon
                  </FieldLabel>
                  <Input
                    id={`${shippingId}-phone`}
                    className="min-h-11 bg-paper md:text-base"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required
                    minLength={7}
                    maxLength={24}
                    defaultValue={user.phone ?? ""}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${shippingId}-address`}>
                    Alamat lengkap
                  </FieldLabel>
                  <Textarea
                    id={`${shippingId}-address`}
                    className="min-h-24 bg-paper md:text-base"
                    name="address"
                    autoComplete="street-address"
                    required
                    maxLength={1000}
                    rows={3}
                    defaultValue={user.address ?? ""}
                  />
                </Field>
              </FieldGroup>
              {shippingError ? (
                <p className={`${statusClasses("error")} !m-0`} role="alert">
                  {shippingError}
                </p>
              ) : null}
              {saved ? (
                <p className={`${statusClasses("success")} !m-0`} role="status">
                  {saved}
                </p>
              ) : null}
              <Button type="submit" disabled={request.pending}>
                {saving ? "Menyimpan…" : "Simpan data pengiriman"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  return (
    <RequireSession>
      <ProfileContent />
    </RequireSession>
  );
}
