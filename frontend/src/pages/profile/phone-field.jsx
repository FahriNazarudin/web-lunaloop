import { useTranslation } from "react-i18next";
import { useId, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Field, FieldError, FieldLabel } from "../../components/ui/field";
import { getPhoneCountries, splitPhone } from "./phone";

export default function PhoneField({ value, defaultCountry, error }) {
  const { t, i18n } = useTranslation();
  const id = useId();
  const phoneCountries = useMemo(
    () => getPhoneCountries(i18n.language),
    [i18n.language],
  );
  const [{ country, number }, setPhone] = useState(() =>
    splitPhone(value, defaultCountry),
  );
  const selected = phoneCountries.find((option) => option.code === country);

  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {t("common.phone")}{" "}
        <span className="text-destructive" aria-hidden="true">
          *
        </span>
      </FieldLabel>
      <div className="text-control-text focus-within:border-control-text focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-outline focus-within:shadow-none has-[[aria-invalid=true]]:border-error-text has-[[aria-invalid=true]]:shadow-none flex min-h-11 items-stretch rounded-2xl border border-input bg-paper shadow-sm">
        <div className="relative flex shrink-0 items-center gap-2 border-r border-outline px-3 focus-within:underline">
          <span aria-hidden="true">
            {selected.flag} {selected.prefix}
          </span>
          <ChevronDown size={15} aria-hidden="true" />
          <select
            name="phoneCountry"
            aria-label={t("profile.phoneCode")}
            className="absolute inset-0 size-full cursor-pointer opacity-0 focus:!outline-none"
            value={country}
            onChange={(event) =>
              setPhone({ country: event.target.value, number })
            }
          >
            {phoneCountries.map(({ code, name, prefix, flag }) => (
              <option key={code} value={code}>
                {flag} {name} ({prefix})
              </option>
            ))}
          </select>
        </div>
        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          className="min-w-0 flex-1 rounded-r-2xl bg-transparent focus:!outline-none px-3 text-base"
          placeholder={country === "ID" ? "82123456789" : t("common.phone")}
          value={number}
          onChange={(event) =>
            setPhone(splitPhone(event.target.value, country))
          }
          maxLength={24}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? id + "-error" : undefined}
        />
      </div>
      <FieldError id={id + "-error"} error={{ message: error }} />
    </Field>
  );
}
