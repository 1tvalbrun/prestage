// Checks on what an operator types into an access-log entry (plan §10.3).
// The log outlives account deletion, so a reason must not carry the
// person's raw Clerk id or an email address: either would undo the
// deletion it records. Plain string checks; each throws why it refused.

export const MAX_OPERATOR_CHARS = 64
export const MAX_REASON_CHARS = 200

export const operatorActor = (operator: string): string => {
  const name = operator.trim()
  if (name.length === 0) throw new Error("operator is required: who is running this")
  if (name.length > MAX_OPERATOR_CHARS) {
    throw new Error(`operator must be ${MAX_OPERATOR_CHARS} characters or fewer`)
  }
  return `operator:${name}`
}

export const checkedReason = (reason: string): string => {
  const text = reason.trim()
  if (text.length === 0) throw new Error("reason is required, e.g. a privacy request or ticket id")
  if (text.length > MAX_REASON_CHARS) {
    throw new Error(`reason must be ${MAX_REASON_CHARS} characters or fewer`)
  }
  if (text.includes("@")) throw new Error("reason must not contain an email address")
  if (text.includes("user_")) throw new Error("reason must not contain a Clerk user id")
  return text
}
