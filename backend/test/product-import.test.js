import assert from "node:assert/strict";
import test from "node:test";
import ProductController from "../controllers/ProductController.js";
import { prisma } from "../src/config.js";

const product = {
  name: "Luna",
  description: "Cover",
  variantPrices: { "Non-Thermal": 15000, Tennis: 20000, Thermal: 25000 },
};
const id = "00000000-0000-4000-8000-000000000001";
function mockTransaction(t) {
  const original = prisma.$transaction;
  const tx = t.mock.fn(async () => {});
  prisma.$transaction = tx;
  t.after(() => {
    prisma.$transaction = original;
  });
  assert.equal(prisma.$transaction, tx);
  return tx;
}
async function submit(rows) {
  let result;
  await ProductController.importProducts(
    { body: { products: JSON.stringify(rows) }, files: [] },
    {
      json: (body) => {
        result = body;
      },
    },
    (error) => {
      throw error;
    },
  );
  return result;
}

test("rejects invalid rows and duplicate IDs before writing anything", async (t) => {
  const tx = mockTransaction(t);
  await assert.rejects(submit([product, { ...product, name: " " }]), {
    name: "InvalidProductDetails",
  });
  await assert.rejects(submit([product, { ...product, photoIndex: 0 }]), {
    name: "InvalidProductImage",
  });
  await assert.rejects(
    submit([
      { ...product, id },
      { ...product, id },
    ]),
    { name: "ProductNotFound" },
  );
  assert.equal(tx.mock.calls.length, 0);
});

test("one transaction for updates and products without photos", async (t) => {
  const tx = mockTransaction(t);
  assert.deepEqual(await submit([{ ...product, id }, product]), { count: 2 });
  assert.equal(tx.mock.calls.length, 1);
  assert.equal(tx.mock.calls[0].arguments[0].length, 2);
});
