import { v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { requireIdentity } from "./guard"
import { accountJobFor, requestAccountDeletion } from "./deletion"
import { isPackId } from "../src/domains/registry"
import { TERMS_VERSION } from "../src/lib/legal"

// Identity check without requireIdentity's throw: the onboarding gate mounts
// this on every route, including moments before the Convex socket finishes
// authenticating, and a throw there would crash the app shell. Unauthenticated
// reads fail closed to null, the same signal as "no user row yet".
export const getCurrent = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null
    return await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
      .first()
  },
})

// Submitting the onboarding form is the acceptance act (clickwrap): the UI
// blocks submit behind the checkbox, the server records when and which
// version. Idempotent: a double-submit or back-navigation returns the
// existing row untouched.
export const completeOnboarding = mutation({
  args: { lane: v.string() },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    if (!isPackId(args.lane)) throw new Error("Unknown lane")
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
      .first()
    if (existing) return existing._id
    // Mid-deletion, a fresh account would be swept by the cascade still
    // running for this Clerk id.
    if (await accountJobFor(ctx, identity.subject)) throw new Error("Account deletion in progress")
    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      displayName: typeof identity.name === "string" ? identity.name : undefined,
      lanes: [args.lane],
      defaultLane: args.lane,
      termsAcceptedAt: Date.now(),
      termsVersion: TERMS_VERSION,
    })
  },
})

// Lanes are additive: enabling one never touches existing data, and
// there's deliberately no remove — history in a lane stays reachable.
export const addLane = mutation({
  args: { lane: v.string() },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    if (!isPackId(args.lane)) throw new Error("Unknown lane")
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", identity.subject))
      .first()
    if (!user) throw new Error("Complete onboarding first")
    if (user.lanes.includes(args.lane)) return user._id
    await ctx.db.patch(user._id, { lanes: [...user.lanes, args.lane] })
    return user._id
  },
})

// Deletes everything the caller owns, the guarantee /privacy makes: the
// users row now (the onboarding gate reads the account as gone), every
// other row in batches behind it, uploads that never reached a practice
// included, and the Clerk user last (convex/deletion.ts). The address
// leaves the update emails in the background; that list is at Resend
// (convex/updateEmails.ts). The client signs out once this returns.
export const deleteAccount = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx)
    await requestAccountDeletion(ctx, identity.subject, identity.email)
  },
})
