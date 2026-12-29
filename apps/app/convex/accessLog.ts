import { v } from "convex/values"
import { internalMutation, type MutationCtx } from "./_generated/server"
import type { AccessAction, AccessTarget } from "./schema"
import { checkedReason, operatorActor } from "../src/lib/accessLog"
import { subjectHash } from "../src/lib/subjectHash"

// The access log (plan §10.3): who ran which operator or cron action on
// whose data, and why. logAccess is its only writer and nothing updates
// or deletes a row. It runs inside the mutation it records, so the action
// and its entry commit together or not at all.

export const logAccess = async (
  ctx: MutationCtx,
  entry: AccessTarget & { actor: string; action: AccessAction; reason: string }
) => {
  await ctx.db.insert("accessLog", entry)
}

// Every operator command takes these two, and logs before it acts.
export const operatorArgs = { operator: v.string(), reason: v.string() }

export const logOperator = async (
  ctx: MutationCtx,
  args: { operator: string; reason: string },
  action: AccessAction,
  target: AccessTarget
) => {
  await logAccess(ctx, {
    actor: operatorActor(args.operator),
    action,
    reason: checkedReason(args.reason),
    ...target,
  })
}

// A person is logged by their salted hash, never their Clerk id. Without
// the salt there is no way to log them, so the operator action refuses.
export const personHash = async (clerkId: string): Promise<string> => {
  const salt = process.env.CONSENT_PROOF_SALT
  if (!salt) {
    throw new Error("CONSENT_PROOF_SALT is not set; operator actions on a person need it for the access log")
  }
  return await subjectHash(salt, clerkId)
}

// For operator actions that run as actions (usage:summary), which cannot
// write themselves: the action calls this first and stops if it throws.
// Dataset and config targets only; a person's entry is written in the
// mutation that touches them. The action union widens when another
// action-run command needs it.
export const recordOperator = internalMutation({
  args: {
    ...operatorArgs,
    action: v.literal("usage.summary"),
    targetType: v.union(v.literal("dataset"), v.literal("config")),
    targetId: v.string(),
  },
  handler: async (ctx, { operator, reason, action, ...target }) => {
    await logOperator(ctx, { operator, reason }, action, target)
  },
})
