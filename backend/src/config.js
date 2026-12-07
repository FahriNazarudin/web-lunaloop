import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
export const production = process.env.NODE_ENV === "production";
const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
export const appUrl = new URL(
  process.env.APP_URL ||
    (vercelHost ? `https://${vercelHost}` : "http://localhost:5173"),
);
