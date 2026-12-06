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

const addressFields = [
  { name: "village", label: "Kelurahan", autoComplete: "address-level4" },
  { name: "district", label: "Kecamatan", autoComplete: "address-level3" },
  { name: "city", label: "Kota/Kabupaten", autoComplete: "address-level2" },
  { name: "province", label: "Provinsi", autoComplete: "address-level1" },
  { name: "postalCode", label: "Kode pos", autoComplete: "postal-code" },
];
const maxAddressLength = 1000;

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
  const admin = user.role === "admin";
  const shippingId = useId();
  const [edited, setEdited] = useState(false);
  const [addressError, setAddressError] = useState("");
  const address = readAddress(user.address ?? "");
  const saving = request.id === shippingId && request.pending;
  const shippingError = request.id === shippingId && request.error;
  const saved = request.id === shippingId && !edited && request.message;

  function saveShipping(event) {
    event.preventDefault();
    if (request.pending) return;
    const form = new FormData(event.currentTarget);
    const street = form.get("street").trim();
    const details = addressFields.map(({ name }) => form.get(name).trim());
    if (!street || details.some((value) => !value)) {
      setAddressError("Isi semua kolom alamat pengiriman.");
      return;
    }

    const address = [
      street,
      ...addressFields.map(({ label }, index) => `${label}: ${details[index]}`),
    ].join("\n");
    if (address.length > maxAddressLength) {
      setAddressError(
        "Ringkas alamat pengiriman hingga maksimal 1.000 karakter.",
      );
      return;
    }

    const fields = { phone: form.get("phone"), address };
    setEdited(false);
    dispatch(
      authRequested({ id: shippingId, mode: "shipping-profile", fields }),
    );
  }

  return (
    <section className="shop-theme mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:py-12">
      <header className="mb-6 flex items-center gap-4 rounded-3xl bg-tinted-surface px-6 py-7 sm:px-8">
        <span
          aria-hidden="true"
          className="grid size-14 shrink-0 place-items-center rounded-full bg-paper text-xl font-semibold"
        >
          {user.name.trim().slice(0, 1).toLocaleUpperCase("id-ID")}
        </span>
        <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
          Profil saya
        </h1>
      </header>
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] tablet:gap-6">
        <Card className="min-w-0 overflow-hidden rounded-2xl bg-paper pt-0">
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
              {!admin && (
                <Button variant="outline" to={routes.order.index}>
                  Pesanan saya
                </Button>
              )}
              <Button
                variant="outline"
                to={admin ? routes.admin.products : routes.product.index}
              >
                {admin ? "Kelola produk" : "Jelajahi koleksi"}
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0 overflow-hidden rounded-2xl bg-paper pt-0">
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
              onChange={() => {
                setEdited(true);
                setAddressError("");
              }}
            >
              <FieldGroup className="sm:grid-cols-2">
                <Field className="sm:col-span-2">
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
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor={`${shippingId}-street`}>
                    Jalan
                  </FieldLabel>
                  <Textarea
                    id={`${shippingId}-street`}
                    className="min-h-20 bg-paper md:text-base"
                    name="street"
                    autoComplete="street-address"
                    required
                    maxLength={maxAddressLength}
                    rows={2}
                    defaultValue={address.street}
                  />
                </Field>
                {addressFields.map(({ name, label, autoComplete }) => (
                  <Field key={name}>
                    <FieldLabel htmlFor={`${shippingId}-${name}`}>
                      {label}
                    </FieldLabel>
                    <Input
                      id={`${shippingId}-${name}`}
                      className="min-h-11 bg-paper md:text-base"
                      name={name}
                      autoComplete={autoComplete}
                      required
                      inputMode={name === "postalCode" ? "numeric" : undefined}
                      pattern={name === "postalCode" ? "[0-9]{5}" : undefined}
                      maxLength={name === "postalCode" ? 5 : maxAddressLength}
                      defaultValue={address[name] ?? ""}
                    />
                  </Field>
                ))}
              </FieldGroup>
              {addressError || shippingError ? (
                <p className={`${statusClasses("error")} !m-0`} role="alert">
                  {addressError || shippingError}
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
