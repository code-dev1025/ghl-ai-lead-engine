import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { config } from "../config";
import { CONCIERGE_SYSTEM, personaSystem } from "./prompts";
import { Decision, PersonaReply } from "./schema";
import { renderLeadState, renderTranscript, type BrainInput } from "./context";
import type { ScenarioId } from "../types";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Credentials resolve from ANTHROPIC_API_KEY or an `ant auth login` profile.
  // The constructor can throw CredentialsError; callers route that through wrap().
  client ??= new Anthropic({ timeout: 45_000, maxRetries: 2 });
  return client;
}

export class ClaudeUnavailableError extends Error {}

/** Messages API call with structured output. Refusals fall back server-side to Anthropic's default fallback model. */
async function structured<T>(system: string, user: string, format: Parameters<typeof betaZodOutputFormat>[0]) {
  const res = await getClient().beta.messages.parse({
    model: config.anthropicModel,
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    // SMS turns are latency-sensitive and short: low effort keeps replies to a few seconds.
    output_config: { effort: "low", format: betaZodOutputFormat(format) },
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: user }],
  });
  if (res.stop_reason === "refusal") throw new Error(`Model declined: ${res.stop_details?.category ?? "unknown"}`);
  if (res.stop_reason === "max_tokens") throw new Error("Model output was truncated");
  if (!res.parsed_output) throw new Error("Model returned no parseable output");
  return res.parsed_output as T;
}

export async function claudeDecide(input: BrainInput): Promise<Decision> {
  const user = `${renderLeadState(input)}

SMS TRANSCRIPT (oldest first):
${renderTranscript(input.transcript) || "(no messages yet)"}

Decide the next text to ${input.lead.firstName} and report what you learned.`;
  try {
    return await structured<Decision>(CONCIERGE_SYSTEM, user, Decision);
  } catch (err) {
    throw wrap(err);
  }
}

export async function claudePersona(scenario: ScenarioId, input: BrainInput, treatment: string): Promise<string> {
  const transcript = renderTranscript(input.transcript)
    .replaceAll("LEAD:", "YOU:")
    .replaceAll("SOPHIE:", "MED SPA:")
    .replaceAll("AUTOMATION:", "MED SPA:");
  const user = `Conversation so far (oldest first):\n${transcript}\n\nWrite your next text.`;
  try {
    const out = await structured<PersonaReply>(personaSystem(scenario, input.lead.firstName, treatment), user, PersonaReply);
    return out.reply.trim();
  } catch (err) {
    throw wrap(err);
  }
}

function wrap(err: unknown): Error {
  if (err instanceof Anthropic.CredentialsError) {
    return new ClaudeUnavailableError("No Claude credentials found (set ANTHROPIC_API_KEY or run `ant auth login`)");
  }
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    return new ClaudeUnavailableError("Claude credentials are invalid");
  }
  if (err instanceof Anthropic.APIError) return new Error(`Claude API ${err.status}: ${err.message}`);
  return err instanceof Error ? err : new Error(String(err));
}
