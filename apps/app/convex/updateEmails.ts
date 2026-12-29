import { v } from "convex/values"
import { internalAction, internalMutation, internalQuery } from "./_generated/server"
import { internal } from "./_generated/api"

// The update emails' mailing list, which lives in Resend. Addresses are never
// logged: failures come back as a step and status, because Resend's error
// bodies and the runtime's network errors can both quote the address.

const callResend = (apiKey: string, method: "GET" | "POST" | "DELETE", path: string, body?: object) =>
  fetch(`https://api.resend.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      // Resend refuses requests without one.
      "User-Agent": "prestage",
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null)

const contactPath = (email: string) => `/contacts/${encodeURIComponent(email)}`

// Adds an address to the waitlist audience. Safe to repeat, which webhook
// retries rely on: a contact Resend already holds is only added to the
// audience, never re-created, so an unsubscribe survives. Returns what
// failed, or null.
export const addToAudience = async (
  email: string,
  apiKey: string,
  audienceId: string
): Promise<string | null> => {
  const existing = await callResend(apiKey, "GET", contactPath(email))
  if (!existing) return "lookup unreachable"
  if (!existing.ok && existing.status !== 404) return `lookup ${existing.status}`

  const added = existing.ok
    ? await callResend(apiKey, "POST", `${contactPath(email)}/segments/${audienceId}`)
    : await callResend(apiKey, "POST", "/contacts", { email, segments: [{ id: audienceId }] })
  if (!added) return "add unreachable"
  return added.ok ? null : `add ${added.status}`
}

// Deletes the contact itself, not just its audience membership, so Resend
// keeps no copy of the address. Already gone counts as done. Returns what
// failed, or null.
const deleteContact = async (email: string, apiKey: string): Promise<string | null> => {
  const deleted = await callResend(apiKey, "DELETE", contactPath(email))
  if (!deleted) return "delete unreachable"
  return deleted.ok || deleted.status === 404 ? null : `delete ${deleted.status}`
}

const REMOVAL_BATCH = 100

export const waitingRemovals = internalQuery({
  args: {},
  handler: async (ctx) => await ctx.db.query("emailRemovals").order("asc").take(REMOVAL_BATCH),
})

// An overlapping run may have finished this one first.
export const finishRemoval = internalMutation({
  args: { id: v.id("emailRemovals") },
  handler: async (ctx, args) => {
    if (await ctx.db.get(args.id)) await ctx.db.delete(args.id)
  },
})

// Works through the addresses deleted accounts left behind. Runs right after
// each deletion and hourly (convex/crons.ts); whatever fails stays for the
// next run. One at a time, to stay under Resend's rate limit.
export const removePending = internalAction({
  args: {},
  handler: async (ctx): Promise<void> => {
    const removals = await ctx.runQuery(internal.updateEmails.waitingRemovals, {})
    if (removals.length === 0) return
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      console.error(`[updateEmails] RESEND_API_KEY is not set; ${removals.length} removals waiting`)
      return
    }
    for (const removal of removals) {
      const failure = await deleteContact(removal.email, apiKey)
      if (failure) {
        console.error(`[updateEmails] removal ${removal._id} still waiting: ${failure}`)
        continue
      }
      await ctx.runMutation(internal.updateEmails.finishRemoval, { id: removal._id })
    }
  },
})
