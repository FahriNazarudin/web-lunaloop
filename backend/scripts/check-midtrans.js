import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createPayment } from "../controllers/orders/midtrans.js";

if (
  !process.env.MIDTRANS_CLIENT_KEY?.trim().startsWith("SB-Mid-client-") ||
  process.env.MIDTRANS_IS_PRODUCTION !== "false" ||
  !process.env.MIDTRANS_SERVER_KEY?.trim().startsWith("SB-Mid-server-")
) {
  console.error(
    "Gunakan Client Key (SB-Mid-client-) dan Server Key (SB-Mid-server-) dari akun Sandbox yang sama dengan MIDTRANS_IS_PRODUCTION=false.",
  );
  process.exitCode = 1;
} else {
  const id = `lunaloop-test-${randomUUID()}`;
  try {
    await createPayment(
      { id, total: 10000, recipientPhone: "081234567890" },
      { name: "Tes LunaLoop", email: "sandbox@example.com" },
    );
    console.info(`Snap Sandbox menerima Server Key. ID uji: ${id}`);
  } catch {
    console.error(
      "Snap Sandbox gagal. Periksa Server Key dan koneksi internet.",
    );
    process.exitCode = 1;
  }
}
