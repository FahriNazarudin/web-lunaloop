import { readFileSync } from "node:fs";

const capacities = [1, 3, 5, 8, 13, 18];
const domestic = ["Pos Reguler"];
const international = ["EMS Barang", "Pos Ekspor", "Paketpos Cepat LN"];
let indonesia, overseas;

function rates(local) {
  try {
    if (local)
      return (indonesia ??= JSON.parse(
        readFileSync(
          new URL(
            "../../data_ongkir/ongkir-dalam-negeri.json",
            import.meta.url,
          ),
          "utf8",
        ),
      ));
    return (overseas ??= JSON.parse(
      readFileSync(
        new URL("../../data_ongkir/ongkir-luar-negeri.json", import.meta.url),
        "utf8",
      ),
    ));
  } catch {
    throw { name: "ShippingUnavailable" };
  }
}

function invalid(message) {
  throw { name: "CheckoutConflict", message };
}

function destination(address) {
  const fields = Object.fromEntries(
    (address || "").split(/\r?\n/).map((line) => {
      const [key, ...parts] = line.split(":");
      return [key.trim(), parts.join(":").trim()];
    }),
  );
  // Profiles saved before the country selector used the Indonesian address form.
  const legacy =
    "Kelurahan" in fields && "Kecamatan" in fields && "Kode pos" in fields;
  const country = fields.Negara?.toUpperCase() ?? (legacy ? "ID" : "");
  if (!/^[A-Z]{2}$/.test(country)) invalid("Pilih negara tujuan di profil.");
  const postalCode = fields["Kode pos"] || "";
  const local = country === "ID";
  if (local && !/^\d{5}$/.test(postalCode))
    invalid("Lengkapi kode pos 5 digit di profil.");
  const data = rates(local);
  const target = data.tujuan[local ? postalCode : country];
  if (!target)
    invalid(
      local
        ? "Kode pos tidak terdaftar. Periksa profil."
        : "Pengiriman ke negara ini belum tersedia.",
    );
  if (local && target.periksa_kabupaten_kota === "Ya") {
    const city = (value) =>
      value
        .toLowerCase()
        .replace(/^(kota administrasi|kota|kabupaten|kab\.?)\s+/, "")
        .trim();
    if (city(fields["Kota/Kabupaten"] || "") !== city(target.kabupaten_kota))
      invalid(
        "Kota atau kabupaten tidak cocok dengan kode pos. Periksa profil.",
      );
  }
  if (local && !["Pos", "Estimasi"].includes(target.status_tarif))
    invalid("Tarif untuk kode pos ini belum tersedia.");
  return { country, postalCode, local, data, target };
}

function compare(a, b) {
  return a.cost - b.cost || a.count - b.count || a.capacity - b.capacity;
}

// dp[n] is the best way to fit at least n covers. Only the last box needs slack.
export function pack(quantity, boxes) {
  if (!boxes.length) return null;
  // Bound memory even for very large cart quantities. For a best-rate box of
  // capacity k, k copies of any other size can be replaced at equal capacity
  // without raising cost or box count (prefer larger sizes on equal rates).
  const best = boxes.reduce((a, b) => {
    const diff = a.price * b.capacity - b.price * a.capacity;
    return diff < 0 || (diff === 0 && a.capacity >= b.capacity) ? a : b;
  });
  const bound =
    (best.capacity - 1) * boxes.reduce((sum, b) => sum + b.capacity, 0);
  const repeats = Math.max(0, Math.floor((quantity - bound) / best.capacity));
  const remaining = quantity - repeats * best.capacity;
  const dp = [{ cost: 0, count: 0, capacity: 0 }];
  for (let n = 1; n <= remaining; n++) {
    for (const box of boxes) {
      const previous = dp[Math.max(0, n - box.capacity)];
      const next = {
        cost: previous.cost + box.price,
        count: previous.count + 1,
        capacity: previous.capacity + box.capacity,
        box,
      };
      if (!dp[n] || compare(next, dp[n]) < 0) dp[n] = next;
    }
  }
  const counts = new Map();
  if (repeats) counts.set(best, repeats);
  for (let n = remaining; n > 0;) {
    const { box } = dp[n];
    counts.set(box, (counts.get(box) || 0) + 1);
    n -= box.capacity;
  }
  const plan = [];
  let left = quantity;
  for (const [box, count] of counts) {
    const full = Math.min(count, Math.floor(left / box.capacity));
    if (full) plan.push({ ...box, count: full, covers: box.capacity });
    left -= full * box.capacity;
    if (full < count) {
      plan.push({ ...box, count: 1, covers: left });
      left = 0;
    }
  }
  return {
    cost: dp[remaining].cost + repeats * best.price,
    count: dp[remaining].count + repeats,
    plan,
  };
}

export function shippingOptions(address, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) return [];
  const { country, postalCode, local, data, target } = destination(address);
  const options = [];
  for (const service of local ? domestic : international) {
    const key = service.toLowerCase().replaceAll(" ", "_");
    const boxes = [];
    for (const [id, size] of Object.entries(data.dus)) {
      const row = target.tarif_per_dus?.[id];
      const rate = local ? row : row?.find((r) => r.layanan === service);
      const price = local ? rate?.[key + "_rp"] : rate?.ongkir_idr;
      const days = local
        ? parseInt(rate?.[key + "_estimasi"], 10)
        : rate?.estimasi_hari;
      if (
        !Number.isSafeInteger(price) ||
        price <= 0 ||
        (!local && !Number.isInteger(days))
      )
        continue;
      boxes.push({
        id,
        capacity: capacities[id - 1],
        price,
        days: Number.isInteger(days) ? days : null,
        dimensions: [size.panjang_cm, size.lebar_cm, size.tinggi_cm],
        weight: size.berat_gram,
      });
    }
    const packed = pack(quantity, boxes);
    if (!packed) continue;
    const days = packed.plan.every((b) => b.days !== null)
      ? Math.max(...packed.plan.map((b) => b.days))
      : null;
    const estimate =
      days === null
        ? null
        : local
          ? days === 0
            ? "Hari yang sama"
            : days + " hari"
          : days + "–" + (days + 5) + " hari";
    options.push({
      country,
      postalCode,
      quantity,
      service,
      estimate,
      ...packed,
    });
  }
  if (!options.length)
    invalid("Layanan pengiriman belum tersedia untuk tujuan ini.");
  // Stable sort keeps international service priority on equal prices.
  options.sort((a, b) => a.cost - b.cost);
  return local ? options : options.slice(0, 1);
}
