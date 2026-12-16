// One model ladder for every OpenAI call site (Convex actions only): "fast"
// covers orchestration and intake, "quality" covers audit and report and
// falls back to fast. Env vars live in the Convex deployment env.
type OpenAIEnv = Record<string, string | undefined>

export type ModelTier = "fast" | "quality"

const DEFAULT_MODEL = "gpt-6-luna"

export const resolveModel = (tier: ModelTier, env: OpenAIEnv = process.env): string =>
  tier === "quality"
    ? env.OPENAI_MODEL_QUALITY ?? env.OPENAI_MODEL_FAST ?? DEFAULT_MODEL
    : env.OPENAI_MODEL_FAST ?? DEFAULT_MODEL

// Reasoning models spend most of their latency and output tokens thinking,
// and default to medium effort. Low is where OpenAI says to start when moving
// from gpt-5's "minimal", which gpt-6 doesn't list. "none" is lower still and
// supported, but untested here.
// Non-reasoning models reject the parameter, so it's only sent where the
// model family takes it.
const isReasoningModel = (model: string): boolean => /^(gpt-[56]|o\d)/.test(model)

export type ModelSettings = { model: string; reasoning_effort?: "low" }

export const modelSettings = (tier: ModelTier, env: OpenAIEnv = process.env): ModelSettings => {
  const model = resolveModel(tier, env)
  return isReasoningModel(model) ? { model, reasoning_effort: "low" } : { model }
}

// Dynamic import keeps the SDK out of client bundles that share src/lib.
export const createOpenAI = async () => {
  const { OpenAI } = await import("openai")
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}
