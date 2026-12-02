BEGIN;

INSERT INTO "Category" ("name")
VALUES ('Thermal'), ('Non-Thermal'), ('Tennis')
ON CONFLICT ("name") DO NOTHING;

UPDATE "Product"
SET "categoryId" = (SELECT "id" FROM "Category" WHERE "name" = 'Non-Thermal')
WHERE "categoryId" IN (
    SELECT "id" FROM "Category" WHERE "name" NOT IN ('Thermal', 'Non-Thermal', 'Tennis')
);

DELETE FROM "Category" WHERE "name" NOT IN ('Thermal', 'Non-Thermal', 'Tennis');

COMMIT;
