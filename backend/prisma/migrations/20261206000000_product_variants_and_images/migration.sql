BEGIN;

ALTER TABLE "Product" ADD COLUMN "variantPrices" JSONB;

CREATE TABLE "ProductImage" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "productId" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "data" BYTEA NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ProductImage_productId_position_idx" ON "ProductImage"("productId", "position");

INSERT INTO "ProductImage" ("productId", "name", "data", "position")
SELECT "id", 'foto-produk.webp', "image", 0 FROM "Product";

ALTER TABLE "Product" DROP COLUMN "image";

COMMIT;
