import "dotenv/config";

const database = new URL(process.env.DATABASE_URL);
if (!["127.0.0.1", "localhost", "[::1]"].includes(database.hostname)) {
  throw new Error("Gunakan DATABASE_URL PostgreSQL lokal untuk Sandbox.");
}
database.pathname = process.argv.includes("--vercel-catalog")
  ? "/lunaloop_vercel"
  : "/lunaloop_sandbox";
process.env.DATABASE_URL = database.href;
process.env.MIDTRANS_IS_PRODUCTION = "false";
console.info(`Database lokal ${database.pathname.slice(1)}, Midtrans Sandbox.`);
