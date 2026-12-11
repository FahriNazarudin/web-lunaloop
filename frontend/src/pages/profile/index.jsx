import { statusClasses } from "../../components/common/status";
import Button from "../../components/common/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { FieldGroup } from "../../components/ui/field";
import { TextInput } from "../../components/ui/form-text-input";
import { Link } from "react-router";
import { useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MapPin, UserRound } from "lucide-react";
import { authRequested } from "../../store/auth/actions";
import RequireSession from "../../components/layout/require-session";
import {
  shippingProfileSchema,
  maxAddressLength,
} from "../../schemas/shipping-profile-schema";
import { routes } from "../../utils/routes";

const addressFields = [
  { name: "village", label: "Kelurahan", autoComplete: "address-level4" },
  { name: "district", label: "Kecamatan", autoComplete: "address-level3" },
  { name: "city", label: "Kota/Kabupaten", autoComplete: "address-level2" },
  { name: "province", label: "Provinsi", autoComplete: "address-level1" },
  { name: "postalCode", label: "Kode pos", autoComplete: "postal-code" },
];

function readAddress(address = "") {
  const lines = address.split(/\r?\n/);
  const details = lines.slice(-addressFields.length);
  const street = lines.slice(0, -addressFields.length).join("\n");
  if (
    !street ||
    !addressFields.every(({ label }, index) =>
      details[index]?.startsWith(`${label}: `),
    )
  ) {
    return { street: address };
  }

  return {
    street,
    ...Object.fromEntries(
      addressFields.map(({ name, label }, index) => [
        name,
        details[index].slice(label.length + 2),
      ]),
    ),
  };
}

function ProfileContent() {
  const {
    session: { user },
    request,
  } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const shippingId = useId();
  const [edited, setEdited] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const address = readAddress(user.address ?? "");
  const saving = request.id === shippingId && request.pending;
  const shippingError = request.id === shippingId && request.error;
  const saved = request.id === shippingId && !edited && request.message;

  function saveShipping(event) {
    event.preventDefault();
    if (request.pending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const result = shippingProfileSchema.safeParse(values);
    if (!result.success) {
      setFieldErrors(
        Object.fromEntries(
          result.error.issues.map(({ path, message }) => [path[0], message]),
        ),
      );
      return;
    }

    const { phone, street } = result.data;
    const address = [
      street,
      ...addressFields.map(
        ({ name, label }) => `${label}: ${result.data[name]}`,
      ),
    ].join("\n");
    if (address.length > maxAddressLength) {
      setFieldErrors({
        street: "Ringkas alamat pengiriman hingga maksimal 1.000 karakter.",
      });
      return;
    }

    setFieldErrors({});
    const fields = { phone, address };
    setEdited(false);
    dispatch(
      authRequested({ id: shippingId, mode: "shipping-profile", fields }),
    );
  }

  return (
    <section className="shop-container shop-page">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 tablet:mb-8">
        <h1 className="shop-heading">Profil</h1>
        <Link
          to={routes.order.index}
          className="text-sm font-semibold text-primary underline underline-offset-2"
        >
          Pesanan saya
        </Link>
      </header>
      <div className="grid items-start gap-4 tablet:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] tablet:gap-6">
        <Card className="min-w-0 overflow-hidden rounded-panel bg-paper pt-0 shadow-none">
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
              <Button variant="outline" to={routes.product.index}>
                Jelajahi koleksi
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0 overflow-hidden rounded-panel bg-paper pt-0 shadow-none">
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
              noValidate
              onSubmit={saveShipping}
              onChange={(event) => {
                setEdited(true);
                const { name } = event.target;
                setFieldErrors((errors) => ({ ...errors, [name]: undefined }));
              }}
            >
              <FieldGroup className="sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <TextInput
                    label="Nomor telepon"
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    mandatory
                    maxLength={24}
                    defaultValue={user.phone ?? ""}
                    error={fieldErrors.phone}
                  />
                </div>
                <div className="sm:col-span-2">
                  <TextInput
                    label="Jalan"
                    multiline
                    className="min-h-20"
                    name="street"
                    autoComplete="street-address"
                    mandatory
                    maxLength={maxAddressLength}
                    rows={2}
                    defaultValue={address.street}
                    error={fieldErrors.street}
                  />
                </div>
                {addressFields.map(({ name, label, autoComplete }) => (
                  <TextInput
                    key={name}
                    label={label}
                    name={name}
                    type={name === "postalCode" ? "number" : "text"}
                    autoComplete={autoComplete}
                    mandatory
                    maxLength={
                      name === "postalCode" ? undefined : maxAddressLength
                    }
                    defaultValue={address[name] ?? ""}
                    error={fieldErrors[name]}
                  />
                ))}
              </FieldGroup>
              {shippingError && !edited ? (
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
    <RequireSession customer>
      <ProfileContent />
    </RequireSession>
  );
}
