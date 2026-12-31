BEGIN;
-- Older sessions have no record of their last refresh.
ALTER TABLE "RefreshToken" ADD COLUMN "idleExpiresAt" TIMESTAMP(3) NOT NULL DEFAULT TIMESTAMP '1970-01-01';
ALTER TABLE "RefreshToken" ALTER COLUMN "idleExpiresAt" DROP DEFAULT;
COMMIT;
