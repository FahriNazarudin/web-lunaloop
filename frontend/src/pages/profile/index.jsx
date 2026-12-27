import { useTranslation } from "react-i18next";
import { translateMessage, validation } from "@/config/messages";
import { z } from "zod";
import { loginSchema } from "../../schemas/login-schema";
import { registerSchema } from "../../schemas/register-schema";
import { updateProfile } from "@/store/actions";
import PhoneField from "./phone-field";
import { internationalPhone } from "./phone";
import Button from "../../components/common/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Field, FieldGroup, FieldLabel } from "../../components/ui/field";
import { TextInput } from "../../components/ui/form-text-input";
import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { selectCurrentUser, selectProfileSaving } from "@/store/auth/selector";
import { LockKeyhole } from "lucide-react";
import RequireSession from "../../components/layout/require-session";
import {
  shippingProfileSchema,
  maxAddressLength,
} from "../../schemas/shipping-profile-schema";
import { routes } from "../../utils/routes";

// ISO codes present in the international Pos tariff file.
function getCountries(language) {
  const regionNames = new Intl.DisplayNames([language], { type: "region" });
  return "AD AE AF AG AI AL AM AN AO AR AS AT AU AW AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CK CL CM CN CO CR CU CV CW CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU IC IE IL IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KV KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SK SL SM SN SO SR SS ST SV SY SZ TA TC TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WS XB XE XM XN XS XZ YE YT ZA ZM ZR ZW"
    .split(" ")
    .map((code) => ({ code, name: regionNames.of(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, language));
}

// Address labels are also wire-format markers used by shipping and saved profiles.
const regionFields = [
  { name: "village", label: "Kelurahan", autoComplete: "address-level4" },
  { name: "district", label: "Kecamatan", autoComplete: "address-level3" },
  { name: "city", label: "Kota/Kabupaten", autoComplete: "address-level2" },
  { name: "province", label: "Provinsi", autoComplete: "address-level1" },
];
const addressFields = [
  ...regionFields,
  { name: "postalCode", label: "Kode pos" },
];

function readAddress(address = "") {
  const lines = address.split(/\r?\n/);
  const country = lines.at(-1).match(/^Negara: ([A-Z]{2})$/)?.[1];
  if (country) lines.pop();
  const details = lines.slice(-addressFields.length);
  const street = lines.slice(0, -addressFields.length).join("\n");
  if (
    !street ||
    !addressFields.every(({ label }, index) =>
      details[index]?.startsWith(`${label}: `),
    )
  ) {
    return { street: lines.join("\n"), country };
  }

  return {
    country: country ?? "ID",
    street,
    ...Object.fromEntries(
      addressFields.map(({ name, label }, index) => [
        name,
        details[index].slice(label.length + 2),
      ]),
    ),
  };
}

const passwordSchema = z
  .object({
    currentPassword: loginSchema.shape.password,
    newPassword: registerSchema.shape.password,
    confirmPassword: z.string().min(1, validation.repeatNew),
  })
  .refine(
    ({ newPassword, confirmPassword }) => newPassword === confirmPassword,
    {
      path: ["confirmPassword"],
      message: validation.mismatch,
    },
  );

function ProfileContent({ user }) {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const countries = useMemo(() => getCountries(i18n.language), [i18n.language]);
  const [firstName, ...lastName] = user.name.trim().split(/\s+/);
  const [fieldErrors, setFieldErrors] = useState({});
  const saving = useSelector(selectProfileSaving);
  const [hasCurrentPassword, setHasCurrentPassword] = useState(false);
  const [shippingEdited, setShippingEdited] = useState(false);
  const address = readAddress(user.address ?? "");
  const [country, setCountry] = useState(address.country ?? "");

  function saveProfile(event) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const first = values.firstName.trim();
    const name = [first, values.lastName.trim()].filter(Boolean).join(" ");
    const fields = { name };
    const errors = {};
    if (!first) errors.firstName = validation.firstName;
    else if (name.length > 100) errors.lastName = validation.fullName;

    if (shippingEdited) {
      values.phone = internationalPhone(values.phone, values.phoneCountry);
      const result = shippingProfileSchema.safeParse(values);
      if (!result.success) {
        for (const issue of result.error.issues)
          errors[issue.path[0]] ??= issue.message;
      } else {
        const { phone, street, country } = result.data;
        fields.phone = phone;
        fields.address = [
          street,
          ...addressFields.map(
            ({ name, label }) => `${label}: ${result.data[name]}`,
          ),
          `Negara: ${country}`,
        ].join("\n");
        if (fields.address.length > maxAddressLength)
          errors.street = validation.addressLength;
      }
    }

    if (values.currentPassword) {
      const result = passwordSchema.safeParse(values);
      if (!result.success) {
        for (const issue of result.error.issues)
          errors[issue.path[0]] ??= issue.message;
      } else {
        fields.currentPassword = result.data.currentPassword;
        fields.newPassword = result.data.newPassword;
      }
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      form.elements.namedItem(Object.keys(errors)[0])?.focus();
      return;
    }
    dispatch(
      updateProfile({
        data: fields,
        onSuccess: () => {
          setShippingEdited(false);
          setHasCurrentPassword(false);
          for (const input of form.querySelectorAll('input[type="password"]'))
            input.value = "";
          toast.success(t("profile.saved"));
        },
        onError: (error) => {
          if (error.field) setFieldErrors({ [error.field]: error.message });
          toast.error(translateMessage(t, error.message));
        },
      }),
    );
  }

  return (
    <section className="container pt-6 pb-10 tablet:py-12">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 tablet:mb-8">
        <h1 className="text-heading text-primary">{t("profile.details")}</h1>
        <div className="flex flex-wrap gap-2">
          <Button
            className="rounded-2xl"
            variant="outline"
            to={routes.order.index}
          >
            {t("nav.account.orders")}
          </Button>
          <Button
            className="rounded-2xl"
            variant="outline"
            to={routes.product.index}
          >
            {t("home.explore")}
          </Button>
        </div>
      </header>
      <form
        className="group/fields"
        noValidate
        onSubmit={saveProfile}
        onChange={(event) => {
          const { name, value, form } = event.target;
          if (name === "phone" || name === "phoneCountry")
            setShippingEdited(true);
          if (name === "currentPassword") {
            setHasCurrentPassword(Boolean(value));
            if (!value) {
              form.elements.newPassword.value = "";
              form.elements.confirmPassword.value = "";
            }
          }
          setFieldErrors((errors) => ({
            ...errors,
            ...(name === "currentPassword" &&
              !value && {
                newPassword: undefined,
                confirmPassword: undefined,
              }),
            ...(name === "firstName" && { lastName: undefined }),
            ...(name === "newPassword" && { confirmPassword: undefined }),
            [name === "phoneCountry" ? "phone" : name]: undefined,
          }));
        }}
      >
        <fieldset disabled={saving} className="min-w-0">
          <Card className="w-full min-w-0 overflow-hidden rounded-panel bg-paper shadow-none">
            <CardContent className="grid gap-4">
              <FieldGroup className="sm:grid-cols-2 lg:grid-cols-[0.8fr_0.85fr_1.1fr_1.25fr] xl:grid-cols-4">
                <TextInput
                  name="firstName"
                  label={t("auth.firstName")}
                  autoComplete="given-name"
                  defaultValue={firstName}
                  maxLength={100}
                  mandatory
                  error={fieldErrors.firstName}
                />
                <TextInput
                  name="lastName"
                  error={fieldErrors.lastName}
                  label={t("auth.lastName")}
                  autoComplete="family-name"
                  defaultValue={lastName.join(" ")}
                  maxLength={100}
                />
                <TextInput
                  label={t("common.email")}
                  autoComplete="username"
                  type="email"
                  value={user.email}
                  disabled
                  className="bg-subtle text-control-muted disabled:opacity-100"
                />
                <PhoneField
                  value={user.phone}
                  defaultCountry={address.country}
                  error={fieldErrors.phone}
                />
              </FieldGroup>
              <FieldGroup
                className="sm:grid-cols-3"
                onChange={() => setShippingEdited(true)}
              >
                <div className="col-span-full">
                  <TextInput
                    label={t("address.street")}
                    placeholder={t("address.placeholder")}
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
                {regionFields.map(({ name, autoComplete }) => (
                  <TextInput
                    key={name}
                    label={t(`address.${name}`)}
                    name={name}
                    autoComplete={autoComplete}
                    mandatory={country === "ID" || name === "city"}
                    maxLength={maxAddressLength}
                    defaultValue={address[name] ?? ""}
                    error={fieldErrors[name]}
                  />
                ))}
                <Field>
                  <FieldLabel htmlFor="profile-country">
                    {t("address.country")}{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </FieldLabel>
                  <select
                    id="profile-country"
                    name="country"
                    aria-invalid={Boolean(fieldErrors.country)}
                    aria-describedby={
                      fieldErrors.country ? "country-error" : undefined
                    }
                    autoComplete="country"
                    required
                    value={country}
                    onChange={(event) => setCountry(event.target.value)}
                    className="aria-[invalid=true]:!border-error-text focus:border-control-text focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-outline h-11 w-full min-w-0 rounded-2xl border border-input bg-paper px-3 text-base font-normal"
                  >
                    <option value="">{t("address.selectCountry")}</option>
                    <option value="ID">Indonesia</option>
                    {countries.map(({ code, name }) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.country && (
                    <span
                      id="country-error"
                      role="alert"
                      className="text-error-text"
                    >
                      {translateMessage(t, fieldErrors.country)}
                    </span>
                  )}
                </Field>
                <TextInput
                  name="postalCode"
                  label={t("address.postalCode")}
                  inputMode={country === "ID" ? "numeric" : undefined}
                  autoComplete="postal-code"
                  mandatory={country === "ID"}
                  maxLength={20}
                  defaultValue={address.postalCode ?? ""}
                  error={fieldErrors.postalCode}
                />
              </FieldGroup>
            </CardContent>

            <CardContent>
              <FieldGroup className="lg:grid-cols-3">
                <TextInput
                  label={t("profile.currentPassword")}
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  error={fieldErrors.currentPassword}
                />
                <TextInput
                  label={t("auth.newPassword")}
                  name="newPassword"
                  disabled={!hasCurrentPassword}
                  className="disabled:bg-subtle"
                  type="password"
                  autoComplete="new-password"
                  error={fieldErrors.newPassword}
                />
                <TextInput
                  label={t("profile.repeat")}
                  name="confirmPassword"
                  disabled={!hasCurrentPassword}
                  className="disabled:bg-subtle"
                  type="password"
                  autoComplete="new-password"
                  error={fieldErrors.confirmPassword}
                />
              </FieldGroup>
              <Button
                className="mt-6 rounded-2xl"
                type="submit"
                disabled={saving}
              >
                {saving ? t("common.saving") : t("common.saveChanges")}
              </Button>
            </CardContent>
          </Card>
        </fieldset>
      </form>
    </section>
  );
}

export default function ProfilePage() {
  const user = useSelector(selectCurrentUser);
  return (
    <RequireSession customer>
      {user && <ProfileContent key={user.id} user={user} />}
    </RequireSession>
  );
}
