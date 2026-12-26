import {
  getCountryCallingCode,
  getCountries,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from "libphonenumber-js/min";

const regions = getCountries();
export function getPhoneCountries(language) {
  const names = new Intl.DisplayNames([language], { type: "region" });

  return regions
    .map((code) => ({
      code,
      name: names.of(code),
      prefix: "+" + getCountryCallingCode(code),
      flag: String.fromCodePoint(
        ...[...code].map((letter) => letter.charCodeAt(0) + 127397),
      ),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, language));
}

export function splitPhone(value, defaultCountry) {
  const country = isSupportedCountry(defaultCountry) ? defaultCountry : "ID";
  const raw = (value ?? "").trim().replace(/[\s()-]/g, "");
  if (raw.startsWith("+")) {
    const parsed = parsePhoneNumberFromString(raw, { extract: false });
    if (parsed) {
      const region =
        parsed.country ??
        regions.find(
          (code) => getCountryCallingCode(code) === parsed.countryCallingCode,
        );
      if (region) return { country: region, number: parsed.nationalNumber };
    }
  }
  return {
    country,
    number: country === "ID" ? raw.replace(/^(?:\+?62|0)(?=8)/, "") : raw,
  };
}

export function internationalPhone(number, country) {
  if (!number) return "";
  const phone = parsePhoneNumberFromString(number, {
    defaultCountry: country,
    extract: false,
  });
  if (
    !phone?.isPossible() ||
    phone.ext ||
    phone.countryCallingCode !== getCountryCallingCode(country)
  )
    return null;
  return phone.number;
}
