const fields = {
  Kelurahan: "address.village",
  Kecamatan: "address.district",
  "Kota/Kabupaten": "address.city",
  Provinsi: "address.province",
  "Kode pos": "address.postalCode",
};

// Translate only the field names written by the profile form.
export function formatAddress(address, t, language) {
  const regions = new Intl.DisplayNames([language], { type: "region" });
  return address
    .replace(
      /^Negara: *([a-z]{2}) *$/gim,
      (_, code) => `${t("address.country")}: ${regions.of(code.toUpperCase())}`,
    )
    .replace(
      /^(Kelurahan|Kecamatan|Kota\/Kabupaten|Provinsi|Kode pos):/gm,
      (_, field) => t(fields[field]) + ":",
    );
}
