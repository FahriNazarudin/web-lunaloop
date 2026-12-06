import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backendEnvFile = new URL("../backend/.env", import.meta.url);
const backendEnv = existsSync(backendEnvFile)
  ? parseEnv(readFileSync(backendEnvFile, "utf8"))
  : {};
const backendPort = (process.env.PORT ?? backendEnv.PORT) || 4000;
const proxy = {
  "/api": process.env.BACKEND_URL || `http://127.0.0.1:${backendPort}`,
};
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 5173, strictPort: true, proxy, host: "0.0.0.0" },
  preview: { port: 5173, strictPort: true, proxy, host: "0.0.0.0" },
});
