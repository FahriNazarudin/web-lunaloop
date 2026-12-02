CREATE TYPE "ProductStatus" AS ENUM ('active', 'inactive');

ALTER TABLE "Product" ADD COLUMN "status" "ProductStatus" NOT NULL DEFAULT 'active';
