/**
 * Runtime configuration, read from environment variables (see .env.example).
 *
 * Mode is decided automatically:
 *   - LIVE        when GHL_PRIVATE_TOKEN and GHL_LOCATION_ID are set (and DEMO_MODE != "simulation")
 *   - SIMULATION  otherwise: every GHL workflow is emulated in-process, nothing leaves the server.
 */

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

export const config = {
  get mode(): "simulation" | "live" {
    if (env("DEMO_MODE") === "simulation") return "simulation";
    return env("GHL_PRIVATE_TOKEN") && env("GHL_LOCATION_ID") ? "live" : "simulation";
  },

  /** "native": GHL Conversation AI replies, middleware only scores. "custom": middleware replies + books. */
  get aiReplyMode(): "custom" | "native" {
    return env("AI_REPLY_MODE") === "native" ? "native" : "custom";
  },

  /** "claude" (default when credentials resolve) or "scripted" (offline rules engine). */
  get aiProvider(): "claude" | "scripted" {
    return env("AI_PROVIDER") === "scripted" ? "scripted" : "claude";
  },

  get anthropicModel(): string {
    return env("ANTHROPIC_MODEL") ?? "claude-opus-5-5";
  },

  ghl: {
    get token() {
      return env("GHL_PRIVATE_TOKEN");
    },
    get locationId() {
      return env("GHL_LOCATION_ID");
    },
    get calendarId() {
      return env("GHL_CALENDAR_ID");
    },
    get pipelineId() {
      return env("GHL_PIPELINE_ID");
    },
    get baseUrl() {
      return env("GHL_API_BASE") ?? "https://services.leadconnectorhq.com";
    },
    /** Shared secret GHL workflow webhooks must send (query ?secret= or header x-webhook-secret). */
    get webhookSecret() {
      return env("GHL_WEBHOOK_SECRET");
    },
    /** Optional GHL chat widget id, rendered on the landing page in live mode. */
    get chatWidgetId() {
      return env("NEXT_PUBLIC_GHL_CHAT_WIDGET_ID");
    },
  },

  /** Persist demo state to disk so a server restart mid-demo keeps the board. */
  get dataFile(): string {
    return env("DATA_FILE") ?? ".data/state.json";
  },

  /** Protects the console's mutating endpoints when deployed publicly (optional). */
  get consoleKey(): string | undefined {
    return env("CONSOLE_KEY");
  },
};
