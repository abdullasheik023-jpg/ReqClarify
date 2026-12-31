import { aiEngineStub } from "./ai-engine";
import type { ClarificationEngine } from "./contract";
import { ruleBasedEngine } from "./rules-engine";

/**
 * Engine registry. Add a new implementation here and select it with the
 * REQCLARIFY_ENGINE environment variable ("rules" by default).
 */
const ENGINES: Record<string, ClarificationEngine> = {
  rules: ruleBasedEngine,
  ai: aiEngineStub,
};

export function getEngine(): ClarificationEngine {
  const requested = (process.env.REQCLARIFY_ENGINE ?? "rules").trim().toLowerCase();
  return ENGINES[requested] ?? ruleBasedEngine;
}

export function listEngines(): { id: string; label: string; active: boolean }[] {
  const active = getEngine();
  return Object.values(ENGINES).map((engine) => ({
    id: engine.id,
    label: engine.label,
    active: engine.id === active.id,
  }));
}
