import {
  productSchema,
  productImageSchema,
} from "../../schemas/product-schema.js";
import { productVariants } from "./variants.js";

const details = productSchema.omit({ images: true });
export const fields = ["name", "description", ...productVariants];
export const columns = ["ID", ...fields, "photo"];

export function catalogRow(product) {
  return {
    ID: product.id,
    name: product.name,
    description: product.description,
    ...Object.fromEntries(
      productVariants.map((key) => [
        key,
        String(product.variantPrices?.[key] ?? product.price),
      ]),
    ),
  };
}

export async function workbook(rows, labels) {
  const { utils } = await import("xlsx");
  const keys = columns;
  const sheet = utils.aoa_to_sheet([
    keys.map((key) => labels[key] ?? key),
    ...rows.map((row) =>
      keys.map((key) =>
        productVariants.includes(key) ? Number(row[key]) : row[key],
      ),
    ),
  ]);
  sheet["!cols"] = keys.map((key) => ({
    wch: key === "description" ? 60 : productVariants.includes(key) ? 18 : 38,
  }));
  const book = utils.book_new();
  utils.book_append_sheet(book, sheet, "Products");
  return book;
}

export async function parseWorkbook(buffer, labels) {
  const { read, utils } = await import("xlsx");
  if (new Uint8Array(buffer)[0] !== 0x50) throw Error("bulk.invalid");
  const book = read(buffer, { sheets: 0, cellHTML: false, cellDates: true });
  const sheet = book.Sheets[book.SheetNames[0]];
  const range = utils.decode_range(sheet["!ref"] || "A1");
  if (range.e.c >= columns.length || range.e.r > 100000)
    throw Error("bulk.invalid");
  const [headers, ...data] = utils.sheet_to_json(sheet, {
    header: 1,
    range: 0,
    blankrows: true,
    defval: "",
  });
  // Also accept the earlier separate add and edit templates.
  const keys = [columns, [...fields, "photo"], ["ID", ...fields]].find(
    (layout) =>
      layout.length === headers?.length &&
      layout.every((key, i) => headers[i] === (labels[key] ?? key)),
  );
  if (!keys) throw Error("bulk.invalid");
  const rows = [];
  data.forEach((values, index) => {
    if (values.every((value) => !String(value).trim())) return;
    const row = { line: index + 2, ID: "", photo: "" };
    keys.forEach((key, i) => {
      const cell = sheet[utils.encode_cell({ r: index + 1, c: i })];
      if (cell?.f || cell?.t === "e" || cell?.t === "d")
        throw Error("bulk.invalid");
      row[key] = String(values[i]).trim();
    });

    rows.push(row);
  });
  if (!rows.length) throw Error("bulk.empty");
  return rows;
}

export function reviewRows(rows, catalog, photos) {
  const seen = new Set();
  return rows.map((row) => {
    const original = catalog?.get(row.ID);
    if (row.ID && (!original || seen.has(row.ID)))
      return { row, error: "bulk.badId" };
    if (original && row.photo) return { row, error: "bulk.photoMismatch" };
    seen.add(row.ID);
    const result = details.safeParse({
      name: row.name,
      description: row.description,
      variantPrices: Object.fromEntries(
        productVariants.map((key) => [key, row[key]]),
      ),
    });
    if (!result.success) return { row, error: result.error.issues[0].message };
    if (original && fields.every((key) => row[key] === original[key]))
      return { row, unchanged: true };
    const file = original ? undefined : photos.get(row.photo);
    if (!original && row.photo) {
      if (!file) return { row, error: "bulk.missing" };
      const image = productImageSchema.safeParse(file);
      if (!image.success) return { row, error: image.error.issues[0].message };
    }
    return { row, values: result.data, file };
  });
}

export function importBody(changes) {
  const data = new FormData();
  const indices = new Map();
  const products = changes.map(({ row, values, file }) => {
    if (file && !indices.has(file)) {
      indices.set(file, indices.size);
      data.append("images", file);
    }
    return {
      ...values,
      id: row.ID || undefined,
      photoIndex: indices.get(file),
    };
  });
  data.set("products", JSON.stringify(products));
  return data;
}
