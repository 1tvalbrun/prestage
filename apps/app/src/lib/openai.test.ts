import test from "node:test"
import assert from "node:assert/strict"
import { modelSettings, resolveModel } from "./openai.ts"

test("fast tier prefers OPENAI_MODEL_FAST, else the default", () => {
  assert.equal(resolveModel("fast", { OPENAI_MODEL_FAST: "fast-model" }), "fast-model")
  assert.equal(resolveModel("fast", {}), "gpt-6-luna")
})

test("quality tier falls through quality → fast → default", () => {
  assert.equal(
    resolveModel("quality", { OPENAI_MODEL_QUALITY: "quality-model", OPENAI_MODEL_FAST: "fast-model" }),
    "quality-model"
  )
  assert.equal(resolveModel("quality", { OPENAI_MODEL_FAST: "fast-model" }), "fast-model")
  assert.equal(resolveModel("quality", {}), "gpt-6-luna")
})

test("quality never falls back to fast when quality is set", () => {
  assert.equal(resolveModel("quality", { OPENAI_MODEL_QUALITY: "quality-model" }), "quality-model")
})

test("both tiers request low reasoning on the models in use", () => {
  assert.deepEqual(modelSettings("fast", { OPENAI_MODEL_FAST: "gpt-6-luna" }), {
    model: "gpt-6-luna",
    reasoning_effort: "low",
  })
  assert.deepEqual(modelSettings("quality", { OPENAI_MODEL_QUALITY: "gpt-6.1-terra" }), {
    model: "gpt-6.1-terra",
    reasoning_effort: "low",
  })
})

test("the default model also gets a reasoning effort", () => {
  assert.deepEqual(modelSettings("fast", {}), { model: "gpt-6-luna", reasoning_effort: "low" })
})

test("o-series models also take a reasoning effort", () => {
  assert.deepEqual(modelSettings("fast", { OPENAI_MODEL_FAST: "o4-mini" }), {
    model: "o4-mini",
    reasoning_effort: "low",
  })
})

test("non-reasoning models get no reasoning_effort parameter", () => {
  assert.deepEqual(modelSettings("quality", { OPENAI_MODEL_QUALITY: "gpt-4o" }), {
    model: "gpt-4o",
  })
})
