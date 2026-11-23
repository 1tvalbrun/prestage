import test from "node:test"
import assert from "node:assert/strict"
import { checkedReason, MAX_OPERATOR_CHARS, MAX_REASON_CHARS, operatorActor } from "./accessLog.ts"

test("an operator name becomes a trimmed actor", () => {
  assert.equal(operatorActor("  thierry "), "operator:thierry")
})

test("a blank or overlong operator is refused", () => {
  assert.throws(() => operatorActor("   "))
  assert.throws(() => operatorActor("a".repeat(MAX_OPERATOR_CHARS + 1)))
  assert.equal(operatorActor("a".repeat(MAX_OPERATOR_CHARS)), `operator:${"a".repeat(MAX_OPERATOR_CHARS)}`)
})

test("a reason is trimmed and kept", () => {
  assert.equal(checkedReason(" privacy request PR-12 "), "privacy request PR-12")
})

test("a blank or overlong reason is refused", () => {
  assert.throws(() => checkedReason(""))
  assert.throws(() => checkedReason("x".repeat(MAX_REASON_CHARS + 1)))
  assert.equal(checkedReason("x".repeat(MAX_REASON_CHARS)).length, MAX_REASON_CHARS)
})

// The log outlives deletion, so either of these would undo it.
test("a reason carrying an email or a Clerk id is refused", () => {
  const saying = (words: string) => (error: unknown) =>
    error instanceof Error && error.message.includes(words)
  assert.throws(() => checkedReason("request from jane@example.com"), saying("email"))
  assert.throws(() => checkedReason("delete user_2abc"), saying("Clerk user id"))
})
