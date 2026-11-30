import { connection } from "next/server";
import { jsonNoStore } from "@/lib/server/api-helpers";
import { getGeminiRuntimeConfig } from "@/lib/server/gemini";

export async function GET() {
  await connection();
  const runtime = getGeminiRuntimeConfig();

  return jsonNoStore({
    status: "ok",
    aiConfigured: runtime.configured,
  });
}
