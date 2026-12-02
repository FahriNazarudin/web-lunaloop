BEGIN;

CREATE TABLE "Category" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(100) NOT NULL,
    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

INSERT INTO "Category" ("name")
VALUES ('Peralatan Makan'), ('Pencahayaan'), ('Dekorasi'), ('Tekstil'), ('Umum');

ALTER TABLE "Product" ADD COLUMN "categoryId" UUID;

UPDATE "Product" AS p
SET "categoryId" = c."id"
FROM "Category" AS c
WHERE c."name" = CASE p."id"
    WHEN 'fe2e2af4-b6e0-4464-a7e5-4c33b3cd8d03' THEN 'Peralatan Makan'
    WHEN '8a773897-c327-4294-aa47-b81b3bca6b7f' THEN 'Pencahayaan'
    WHEN '930ed591-6696-495b-9fc2-a595ea1424d5' THEN 'Dekorasi'
    WHEN 'cf428940-9494-41a7-a9e1-6eb5c995073d' THEN 'Tekstil'
    ELSE 'Umum'
END;

ALTER TABLE "Product" ALTER COLUMN "categoryId" SET NOT NULL;
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "Product_categoryId_createdAt_idx" ON "Product"("categoryId", "createdAt");

COMMIT;
