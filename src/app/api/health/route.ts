import { connection } from "next/server";
import { config } from "@/lib/config";
import { engineLabel } from "@/lib/ai/brain";
import { json } from "@/lib/http";

export async function GET() {
  await connection();
  return json({
    ok: true,
    mode: config.mode,
    ai: engineLabel(),
    aiReplyMode: config.aiReplyMode,
    ghl: {
      tokenSet: Boolean(config.ghl.token),
      locationSet: Boolean(config.ghl.locationId),
      calendarSet: Boolean(config.ghl.calendarId),
      webhookSecretSet: Boolean(config.ghl.webhookSecret),
    },
  });
}
