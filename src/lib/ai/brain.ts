import { config } from "../config";
import { treatmentLabel } from "../business";
import { claudeDecide, claudePersona, ClaudeUnavailableError } from "./claude";
import { scriptedDecide, scriptedPersona } from "./scripted";
import type { BrainInput } from "./context";
import type { Decision } from "./schema";
import type { ScenarioId } from "../types";

const g = globalThis as unknown as { __brainState?: { claudeDisabledReason?: string; lastError?: string } };
const state = (g.__brainState ??= {});

export function engineLabel(): string {
  if (config.aiProvider === "scripted") return "Scripted rules (offline)";
  if (state.claudeDisabledReason) return "Scripted rules (Claude unavailable)";
  return `Claude · ${config.anthropicModel}`;
}

export interface BrainResult {
  decision: Decision;
  engine: "claude" | "scripted";
  ms: number;
  fallbackReason?: string;
}

export async function decide(input: BrainInput): Promise<BrainResult> {
  const t0 = Date.now();
  if (config.aiProvider === "claude" && !state.claudeDisabledReason) {
    try {
      const decision = await claudeDecide(input);
      return { decision, engine: "claude", ms: Date.now() - t0 };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      if (err instanceof ClaudeUnavailableError) state.claudeDisabledReason = reason;
      state.lastError = reason;
      console.warn("[brain] Claude failed, using scripted fallback:", reason);
      return { decision: scriptedDecide(input), engine: "scripted", ms: Date.now() - t0, fallbackReason: reason };
    }
  }
  return { decision: scriptedDecide(input), engine: "scripted", ms: Date.now() - t0 };
}

/** Next text from a simulated lead persona (hands-free demo scenarios). */
export async function personaReply(scenario: ScenarioId, input: BrainInput): Promise<string> {
  if (scenario === "ghost") return "";
  if (config.aiProvider === "claude" && !state.claudeDisabledReason) {
    try {
      return await claudePersona(scenario, input, treatmentLabel(input.lead.fields.treatment));
    } catch (err) {
      if (err instanceof ClaudeUnavailableError) state.claudeDisabledReason = err.message;
      console.warn("[brain] persona via Claude failed, using script:", err instanceof Error ? err.message : err);
    }
  }
  return scriptedPersona(scenario, input.lead, input.transcript);
}

/** Lets the console retry Claude after credentials were fixed. */
export function resetBrain() {
  state.claudeDisabledReason = undefined;
  state.lastError = undefined;
}
