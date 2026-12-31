import assert from "node:assert/strict";
import test from "node:test";
import { write } from "xlsx";
import {
  catalogRow,
  workbook,
  parseWorkbook,
  reviewRows,
  importBody,
} from "../src/shared/product/bulk-products.js";

const labels = {
  name: "Nama produk",
  description: "Deskripsi",
  photo: "Nama file foto",
};
const original = catalogRow({
  id: "abc",
  name: "Luna",
  description: "Cover",
  price: 42000,
});
const catalog = new Map([[original.ID, original]]);
const bytes = (book) => write(book, { type: "array", bookType: "xlsx" });

test("Excel edit round trip skips unchanged rows and keeps existing photos", async () => {
  const book = await workbook([original], labels);
  const rows = await parseWorkbook(bytes(book), labels);
  assert.deepEqual(rows, [{ ...original, photo: "", line: 2 }]);
  assert.ok(reviewRows(rows, catalog)[0].unchanged);
  rows[0].Tennis = "55000";
  const data = importBody(reviewRows(rows, catalog));
  assert.equal(
    JSON.parse(data.get("products"))[0].variantPrices.Tennis,
    "55000",
  );
  assert.equal(data.has("images"), false);
  book.Sheets.Products.A1.v = "wrong";
  await assert.rejects(parseWorkbook(bytes(book), labels), /bulk.invalid/);
});
test("Excel add with a filename requires matching photo and validates all prices", async () => {
  const book = await workbook(
    [{ ...original, ID: "", photo: "luna.jpg" }],
    labels,
  );
  const rows = await parseWorkbook(bytes(book), labels);
  assert.equal(reviewRows(rows, null, new Map())[0].error, "bulk.missing");
  const photo = new File(["mock"], "luna.jpg", { type: "image/jpeg" });
  const photos = new Map([[photo.name, photo]]);
  assert.equal(
    importBody(reviewRows(rows, null, photos)).get("images").name,
    photo.name,
  );
  for (const price of ["0", "2.2", "2000000001", ""]) {
    assert.ok(
      reviewRows([{ ...rows[0], Thermal: price }], null, photos)[0].error,
    );
  }
});
test("edit rejects duplicate or unknown IDs", () => {
  const result = reviewRows(
    [original, original, { ...original, ID: "unknown" }],
    catalog,
  );
  assert.deepEqual(
    result.map((r) => r.error),
    [undefined, "bulk.badId", "bulk.badId"],
  );
});
test("empty template and formulas cannot be saved", async () => {
  const book = await workbook([], labels);
  await assert.rejects(parseWorkbook(bytes(book), labels), /bulk.empty/);
  const edit = await workbook([original], labels);
  edit.Sheets.Products.D2.f = "1+2";
  await assert.rejects(parseWorkbook(bytes(edit), labels), /bulk.invalid/);
});

test("one upload can update a product and add new products", async () => {
  const book = await workbook(
    [
      { ...original, Tennis: "50000" },
      ...["A", "B"].map((name) => ({
        ...original,
        ID: "",
        name,
        photo: "cover.jpg",
      })),
    ],
    labels,
  );
  const rows = await parseWorkbook(bytes(book), labels);
  const photo = new File(["mock"], "cover.jpg", { type: "image/jpeg" });
  const result = reviewRows(rows, catalog, new Map([[photo.name, photo]]));
  assert.ok(result.every((item) => item.values));
  assert.deepEqual(
    result.map((item) => item.file),
    [undefined, photo, photo],
  );
});

test("blank photos are optional and edits and creates share one request", async () => {
  const book = await workbook(
    [
      { ...original, name: "Edited" },
      { ...original, ID: "", name: "New" },
    ],
    labels,
  );
  const rows = await parseWorkbook(bytes(book), labels);
  const changes = reviewRows(rows, catalog, new Map());
  assert.ok(changes.every((item) => item.values));
  const body = importBody(changes);
  assert.equal(body.has("images"), false);
  const items = JSON.parse(body.get("products"));
  assert.deepEqual(
    items.map((item) => item.id),
    ["abc", undefined],
  );
  assert.ok(items.every((item) => !Object.hasOwn(item, "photoIndex")));
});
