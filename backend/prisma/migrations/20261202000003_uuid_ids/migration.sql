BEGIN;

ALTER TABLE "Session" DROP CONSTRAINT "Session_userId_fkey";
ALTER TABLE "PasswordReset" DROP CONSTRAINT "PasswordReset_userId_fkey";

ALTER TABLE "User"
    ALTER COLUMN "id" TYPE UUID USING "id"::uuid,
    ALTER COLUMN "id" SET DEFAULT gen_random_uuid();
ALTER TABLE "Session" ALTER COLUMN "userId" TYPE UUID USING "userId"::uuid;
ALTER TABLE "PasswordReset" ALTER COLUMN "userId" TYPE UUID USING "userId"::uuid;

ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PasswordReset" ADD CONSTRAINT "PasswordReset_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Keep the catalog seed idempotent and give old demo URLs a stable UUID.
UPDATE "Product"
SET "id" = CASE "id"
    WHEN 'mug' THEN 'fe2e2af4-b6e0-4464-a7e5-4c33b3cd8d03'
    WHEN 'lamp' THEN '8a773897-c327-4294-aa47-b81b3bca6b7f'
    WHEN 'vase' THEN '930ed591-6696-495b-9fc2-a595ea1424d5'
    WHEN 'cushion' THEN 'cf428940-9494-41a7-a9e1-6eb5c995073d'
    ELSE gen_random_uuid()::text
END
WHERE "id" !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

ALTER TABLE "Product"
    ALTER COLUMN "id" TYPE UUID USING "id"::uuid,
    ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

COMMIT;
