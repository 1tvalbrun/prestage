import test from "node:test"
import assert from "node:assert/strict"
import { subjectHash } from "./subjectHash.ts"

test("the same id and salt always give the same hash", async () => {
  assert.equal(await subjectHash("salt", "user_123"), await subjectHash("salt", "user_123"))
})

test("a different salt or id gives a different hash", async () => {
  const base = await subjectHash("salt", "user_123")
  assert.notEqual(await subjectHash("other", "user_123"), base)
  assert.notEqual(await subjectHash("salt", "user_124"), base)
})

// Pinned against node:crypto's createHmac("sha256", "salt") of "user_123":
// changing the construction would orphan every proof already written.
test("the hash is HMAC-SHA-256 hex keyed by the salt", async () => {
  assert.equal(
    await subjectHash("salt", "user_123"),
    "3de121f91515a979d854fa147ce2c0715b87ff32ec5cec2855200960bab7bd7d"
  )
})
