import { v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { internal } from "./_generated/api"
import { requireIdentity } from "./guard"
import { releaseUpload, releaseUploadsOf } from "./materials"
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

// Deletes everything the caller owns, the guarantee /privacy makes.
// Materials hang off practices; their storage blobs go too, as do uploads
// that never reached a practice. The address also leaves the update emails,
// in the background: that list is at Resend (convex/updateEmails.ts). The Clerk
// account itself survives; signing in again starts at onboarding.
export const deleteAccount = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx)
    const userId = identity.subject

    const practices = await ctx.db
      .query("practices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect()
    for (const practice of practices) {
      const materials = await ctx.db
        .query("materials")
        .withIndex("by_practice", (q) => q.eq("practiceId", practice._id))
        .collect()
      for (const material of materials) {
        if (material.storageId) await releaseUpload(ctx, material.storageId)
        await ctx.db.delete(material._id)
      }
      await ctx.db.delete(practice._id)
    }

    await releaseUploadsOf(ctx, userId)

    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect()
    for (const session of sessions) await ctx.db.delete(session._id)

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk", (q) => q.eq("clerkId", userId))
      .first()
    if (user) await ctx.db.delete(user._id)

    if (!identity.email) {
      console.error("[users.deleteAccount] no email on the token; update emails not stopped")
      return
    }
    await ctx.db.insert("emailRemovals", { email: identity.email })
    await ctx.scheduler.runAfter(0, internal.updateEmails.removePending, {})
  },
})
