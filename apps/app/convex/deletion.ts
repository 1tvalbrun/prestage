import { v } from "convex/values"
import { z } from "zod"
import {
  internalAction,
  internalMutation,
  internalQuery,
  type ActionCtx,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server"
import { internal } from "./_generated/api"
import type { Doc, Id } from "./_generated/dataModel"
import { releaseUpload } from "./materials"
import { PRACTICE_TABLES, USER_TABLES } from "./deletionRegistry"
import { logAccess, logOperator, operatorArgs, personHash } from "./accessLog"
import { subjectHash } from "../src/lib/subjectHash"

// The deletion cascade the privacy policy promises. A request deletes the
// parent row (users or practices) in the same transaction that records the
// job, so everything below it reads as missing at once through the existing
// ownership checks; the rows themselves then go in bounded batches, one per
// scheduled step, so no transaction grows with the account. An account's
// Clerk user goes last, once every Convex row is gone.

type PracticeTable = (typeof PRACTICE_TABLES)[number]
type UserTable = (typeof USER_TABLES)[number]
type CascadeTable = PracticeTable | UserTable

// Sized against Convex's per-transaction read limit at worst-case document
// size, not typical size: a session can carry ~1 MB of transcript (240
// turns at the 4,000-char clamp, sessions.ts), so eight stay under it even
// when every one is full. Real sessions run ~11 KB. An upload read before
// any practice took it carries up to 80,000 chars of text
// (MAX_EXTRACTED_CHARS), ~240 KB at worst. Each is read once: deleteRows
// removes the row before releaseUpload looks it up, so that lookup finds
// nothing. Sixteen stay well inside the sessions' budget.
const BATCH: Record<CascadeTable, number> = {
  sessions: 8,
  usageEvents: 200,
  materials: 100,
  uploads: 16,
}

const byPractice: {
  [T in PracticeTable]: (ctx: MutationCtx, practiceId: Id<"practices">) => Promise<Doc<T>[]>
} = {
  sessions: (ctx, practiceId) =>
    ctx.db
      .query("sessions")
      .withIndex("by_practice", (q) => q.eq("practiceId", practiceId))
      .take(BATCH.sessions),
  usageEvents: (ctx, practiceId) =>
    ctx.db
      .query("usageEvents")
      .withIndex("by_practice", (q) => q.eq("practiceId", practiceId))
      .take(BATCH.usageEvents),
  materials: (ctx, practiceId) =>
    ctx.db
      .query("materials")
      .withIndex("by_practice", (q) => q.eq("practiceId", practiceId))
      .take(BATCH.materials),
}

const byUser: { [T in UserTable]: (ctx: MutationCtx, userId: string) => Promise<Doc<T>[]> } = {
  sessions: (ctx, userId) =>
    ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(BATCH.sessions),
  usageEvents: (ctx, userId) =>
    ctx.db
      .query("usageEvents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(BATCH.usageEvents),
  uploads: (ctx, userId) =>
    ctx.db
      .query("uploads")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .take(BATCH.uploads),
}

// What a row takes with it beyond its own document, keyed on the fields
// that hold outside references so a future table carrying one is covered:
// a stored file is released with its uploads row, and a Runway session gets
// a best-effort DELETE (it ends a live session and may remove Runway's
// record of it). The row goes first: on an uploads row, releaseUpload would
// otherwise delete the row itself and the delete here would fail.
const deleteRows = async (ctx: MutationCtx, docs: Doc<CascadeTable>[]): Promise<number> => {
  for (const doc of docs) {
    await ctx.db.delete(doc._id)
    if ("storageId" in doc && doc.storageId) await releaseUpload(ctx, doc.storageId)
    if ("runwaySessionId" in doc && doc.runwaySessionId) {
      await ctx.scheduler.runAfter(0, internal.avatars.release, {
        runwaySessionId: doc.runwaySessionId,
      })
    }
  }
  return docs.length
}

// One table's batch per call, in registry order; 0 means nothing is left.
const clearPractice = async (ctx: MutationCtx, practiceId: Id<"practices">): Promise<number> => {
  for (const table of PRACTICE_TABLES) {
    const deleted = await deleteRows(ctx, await byPractice[table](ctx, practiceId))
    if (deleted > 0) return deleted
  }
  return 0
}

const clearUser = async (ctx: MutationCtx, userId: string): Promise<number> => {
  for (const table of USER_TABLES) {
    const deleted = await deleteRows(ctx, await byUser[table](ctx, userId))
    if (deleted > 0) return deleted
  }
  return 0
}

const hashFor = async (clerkId: string): Promise<string | undefined> => {
  const salt = process.env.CONSENT_PROOF_SALT
  return salt ? await subjectHash(salt, clerkId) : undefined
}

// An account job's person, for its access-log entries; a practice job has
// none.
const jobSubject = async (job: Doc<"deletionJobs"> | null) => {
  const hash = job?.subjectHash ?? (job?.userId ? await hashFor(job.userId) : undefined)
  return hash ? { targetHash: hash } : {}
}

// Every step is scheduled here, so progressAt always marks the job's last
// move and stepId names the step the stalled-job check inspects.
const scheduleStep = async (ctx: MutationCtx, jobId: Id<"deletionJobs">) => {
  const stepId = await ctx.scheduler.runAfter(0, internal.deletion.step, { jobId })
  await ctx.db.patch(jobId, { stepId, progressAt: Date.now() })
}

// The address waits in emailRemovals until Resend confirms
// (convex/updateEmails.ts), never in a scheduled function's arguments,
// which the dashboard shows. The job keeps only that it was queued.
const queueEmailRemoval = async (ctx: MutationCtx, jobId: Id<"deletionJobs">, email: string) => {
  await ctx.db.insert("emailRemovals", { email })
  await ctx.db.patch(jobId, { emailQueued: true })
  await ctx.scheduler.runAfter(0, internal.updateEmails.removePending, {})
}

// A running account job for this Clerk id, if any. Account jobs are the
// only ones that carry a userId, and it is cleared when they finish.
export const accountJobFor = (ctx: QueryCtx, clerkId: string) =>
  ctx.db
    .query("deletionJobs")
    .withIndex("by_user", (q) => q.eq("userId", clerkId))
    .first()

// Idempotent: a second request while one is in flight returns the first.
// The terms acceptance is copied to a consent proof before the users row
// goes. Without the salt the proof is skipped, loudly — deletion is the
// promise, the proof is not. The address, when the caller has it, is queued
// for removal from the update emails in this same transaction, so a Resend
// outage can neither block the deletion nor lose the removal. An operator
// request has no token to read it from, so the Clerk step looks it up
// instead (deleteClerkUser).
export const requestAccountDeletion = async (
  ctx: MutationCtx,
  clerkId: string,
  email?: string
): Promise<Id<"deletionJobs">> => {
  const existing = await accountJobFor(ctx, clerkId)
  if (existing) return existing._id
  const hash = await hashFor(clerkId)
  if (!hash) console.error("[deletion] CONSENT_PROOF_SALT is not set; deleting without a consent proof")
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk", (q) => q.eq("clerkId", clerkId))
    .first()
  if (user) {
    if (hash) {
      await ctx.db.insert("consentProofs", {
        subjectHash: hash,
        kind: "terms",
        granted: true,
        version: user.termsVersion,
        at: user.termsAcceptedAt,
      })
    }
    await ctx.db.delete(user._id)
  }
  const jobId = await ctx.db.insert("deletionJobs", {
    kind: "account",
    userId: clerkId,
    ...(hash ? { subjectHash: hash } : {}),
    status: "running",
    deleted: 0,
    progressAt: Date.now(),
    resumes: 0,
  })
  await scheduleStep(ctx, jobId)
  if (email) await queueEmailRemoval(ctx, jobId, email)
  return jobId
}

// The caller has already authorized the practice (ownedOrNull).
export const requestPracticeDeletion = async (
  ctx: MutationCtx,
  practiceId: Id<"practices">
): Promise<void> => {
  await ctx.db.delete(practiceId)
  const jobId = await ctx.db.insert("deletionJobs", {
    kind: "practice",
    practiceId,
    status: "running",
    deleted: 0,
    progressAt: Date.now(),
    resumes: 0,
  })
  await scheduleStep(ctx, jobId)
}

// A done job keeps no raw id: the Clerk id gives way to its salted hash
// (filled here if the salt arrived after the request), which is all
// deletion:status needs. Only an unfinished job (running, clerk,
// clerk_failed, failed) holds the id, because its remaining steps need it.
const finish = async (ctx: MutationCtx, job: Doc<"deletionJobs">) => {
  const hash = job.subjectHash ?? (job.userId ? await hashFor(job.userId) : undefined)
  await ctx.db.patch(job._id, {
    status: "done",
    userId: undefined,
    practiceId: undefined,
    ...(hash ? { subjectHash: hash } : {}),
    error: undefined,
    completedAt: Date.now(),
  })
}

// One bounded batch, then the next step. An account clears each practice
// in turn (row first, then its rows), then whatever it owns outside any
// practice, then hands off to the Clerk deletion.
export const step = internalMutation({
  args: { jobId: v.id("deletionJobs") },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId)
    if (!job || job.status !== "running") return

    if (job.practiceId) {
      const deleted = await clearPractice(ctx, job.practiceId)
      if (deleted > 0) {
        await ctx.db.patch(job._id, { deleted: job.deleted + deleted })
        await scheduleStep(ctx, job._id)
        return
      }
      if (job.kind === "practice") {
        await finish(ctx, job)
        return
      }
      await ctx.db.patch(job._id, { practiceId: undefined })
      await scheduleStep(ctx, job._id)
      return
    }

    const userId = job.userId
    if (!userId) {
      await finish(ctx, job)
      return
    }
    const practice = await ctx.db
      .query("practices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first()
    if (practice) {
      await ctx.db.delete(practice._id)
      await ctx.db.patch(job._id, { practiceId: practice._id, deleted: job.deleted + 1 })
      await scheduleStep(ctx, job._id)
      return
    }
    const deleted = await clearUser(ctx, userId)
    if (deleted > 0) {
      await ctx.db.patch(job._id, { deleted: job.deleted + deleted })
      await scheduleStep(ctx, job._id)
      return
    }
    await ctx.db.patch(job._id, { status: "clerk" })
    await ctx.scheduler.runAfter(0, internal.deletion.deleteClerkUser, { jobId: job._id })
  },
})

export const getJob = internalQuery({
  args: { jobId: v.id("deletionJobs") },
  handler: async (ctx, args) => ctx.db.get(args.jobId),
})

// Clerk's error body. Only each error's code and short message are kept:
// the long_message and meta fields are where request details would appear.
const ClerkErrors = z.object({
  errors: z.array(z.object({ code: z.string(), message: z.string() })).min(1),
})

const clerkRefusal = async (response: Response, request: "lookup" | "delete"): Promise<string> => {
  const body = ClerkErrors.safeParse(await response.json().catch(() => null))
  if (!body.success) return `Clerk refused the ${request} (${response.status})`
  const [first] = body.data.errors
  return `Clerk refused the ${request} (${response.status} ${first.code}): ${first.message}`
}

const requestFailure = (error: unknown) =>
  `Request to Clerk failed: ${error instanceof Error ? error.message : String(error)}`

const clerkUserUrl = (clerkId: string) => `https://api.clerk.com/v1/users/${encodeURIComponent(clerkId)}`

// The fields of Clerk's user object the lookup reads.
const ClerkUser = z.object({
  primary_email_address_id: z.string().nullable(),
  email_addresses: z.array(z.object({ id: z.string(), email_address: z.string() })),
})

// The account's primary address, or null when Clerk holds none (or no
// longer holds the user); otherwise why the lookup failed. The address is
// returned, never logged.
const primaryEmailFromClerk = async (
  clerkId: string,
  key: string
): Promise<{ email: string | null } | { error: string }> => {
  try {
    const response = await fetch(clerkUserUrl(clerkId), {
      headers: { Authorization: `Bearer ${key}` },
    })
    if (response.status === 404) return { email: null }
    if (!response.ok) return { error: await clerkRefusal(response, "lookup") }
    const user = ClerkUser.safeParse(await response.json().catch(() => null))
    if (!user.success) return { error: "Clerk's user lookup returned an unexpected body" }
    const primary = user.data.email_addresses.find(
      ({ id }) => id === user.data.primary_email_address_id
    )
    return { email: primary?.email_address ?? null }
  } catch (error) {
    return { error: requestFailure(error) }
  }
}

// Already gone is the outcome we wanted. Returns why the delete failed, or
// undefined once the Clerk user is gone.
const deleteFromClerk = async (clerkId: string, key: string): Promise<string | undefined> => {
  try {
    const response = await fetch(clerkUserUrl(clerkId), {
      method: "DELETE",
      headers: { Authorization: `Bearer ${key}` },
    })
    if (response.ok || response.status === 404) return undefined
    return await clerkRefusal(response, "delete")
  } catch (error) {
    return requestFailure(error)
  }
}

// Clerk's Backend API, with the instance's secret key from the Convex env.
// Before the user goes, an address not yet queued for removal from the
// update emails is read from Clerk and queued: an operator request had no
// token to read it from. A failed lookup stops here, before the delete,
// because the user is the only place left to find the address.
const removeFromClerk = async (
  ctx: ActionCtx,
  job: Doc<"deletionJobs">,
  clerkId: string
): Promise<string | undefined> => {
  const key = process.env.CLERK_SECRET_KEY
  if (!key) return "CLERK_SECRET_KEY is not set in the Convex deployment"
  if (!job.emailQueued) {
    const lookup = await primaryEmailFromClerk(clerkId, key)
    if ("error" in lookup) return lookup.error
    if (lookup.email) {
      await ctx.runMutation(internal.deletion.queueClerkEmail, { jobId: job._id, email: lookup.email })
    }
  }
  return await deleteFromClerk(clerkId, key)
}

// Once per job: an address the request or an earlier attempt queued is not
// queued again.
export const queueClerkEmail = internalMutation({
  args: { jobId: v.id("deletionJobs"), email: v.string() },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId)
    if (!job || job.emailQueued) return
    await queueEmailRemoval(ctx, job._id, args.email)
  },
})

// The cascade's last step. Best-effort: a failure leaves the job
// clerk_failed with its userId and the reason in error (shown by
// deletion:status), so deletion:retryClerk can finish it.
export const deleteClerkUser = internalAction({
  args: { jobId: v.id("deletionJobs") },
  handler: async (ctx, args) => {
    const job = await ctx.runQuery(internal.deletion.getJob, { jobId: args.jobId })
    if (!job || job.status !== "clerk" || !job.userId) return
    const error = await removeFromClerk(ctx, job, job.userId)
    if (error) console.error(`[deletion.deleteClerkUser] job ${args.jobId}: ${error}`)
    await ctx.runMutation(internal.deletion.settleClerk, { jobId: args.jobId, error })
  },
})

// No error means the Clerk user is gone.
export const settleClerk = internalMutation({
  args: { jobId: v.id("deletionJobs"), error: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId)
    if (!job || job.status !== "clerk") return
    if (!args.error) {
      await finish(ctx, job)
      return
    }
    await ctx.db.patch(args.jobId, { status: "clerk_failed", error: args.error })
  },
})

/* ---------- Operator entries (CLI only; docs/privacy-requests.md) ---------- */

// Each takes operator (who is running it) and reason (the privacy request
// or ticket), and writes its access-log entry in the same transaction.

//   npx convex run deletion:requestForUser '{"clerkId":"user_...","operator":"<you>","reason":"<request id>"}'
export const requestForUser = internalMutation({
  args: { clerkId: v.string(), ...operatorArgs },
  handler: async (ctx, { clerkId, ...operator }) => {
    await logOperator(ctx, operator, "deletion.requestForUser", {
      targetType: "user",
      targetHash: await personHash(clerkId),
    })
    return requestAccountDeletion(ctx, clerkId)
  },
})

// A scheduled step that throws is not retried, so a job can stall in
// "running". Resuming re-schedules its next step; harmless on a job that is
// still moving, since a step on a finished job returns at once. The one
// path both the operator and the hourly check use.
const resumeJob = async (ctx: MutationCtx, jobId: Id<"deletionJobs">, resumes: number) => {
  await ctx.db.patch(jobId, { status: "running", resumes, error: undefined })
  await scheduleStep(ctx, jobId)
}

// For a stalled job, or a failed one once its cause is fixed (which also
// restarts its automatic-resume budget).
//   npx convex run deletion:resume '{"jobId":"...","operator":"<you>","reason":"<request id>"}'
export const resume = internalMutation({
  args: { jobId: v.id("deletionJobs"), ...operatorArgs },
  handler: async (ctx, { jobId, ...operator }) => {
    const job = await ctx.db.get(jobId)
    await logOperator(ctx, operator, "deletion.resume", {
      targetType: "deletionJob",
      targetId: jobId,
      ...(await jobSubject(job)),
    })
    if (!job || (job.status !== "running" && job.status !== "failed")) return job?.status ?? null
    await resumeJob(ctx, job._id, job.status === "failed" ? 0 : job.resumes)
    return "running"
  },
})

const STALL_MS = 60 * 60_000
const MAX_RESUMES = 3
const STALLED_BATCH = 50

// Hourly (convex/crons.ts): running jobs with no progress for an hour are
// resumed, up to MAX_RESUMES times; then marked failed with the error the
// stalled step left in its scheduler record, so deletion:status shows it.
export const resumeStalled = internalMutation({
  args: {},
  handler: async (ctx) => {
    const stalled = await ctx.db
      .query("deletionJobs")
      .withIndex("by_status_progress", (q) =>
        q.eq("status", "running").lt("progressAt", Date.now() - STALL_MS)
      )
      .take(STALLED_BATCH)
    for (const job of stalled) {
      const entry = {
        actor: "cron:resumeStalled",
        targetType: "deletionJob" as const,
        targetId: job._id,
        ...(await jobSubject(job)),
      }
      if (job.resumes < MAX_RESUMES) {
        await resumeJob(ctx, job._id, job.resumes + 1)
        await logAccess(ctx, {
          ...entry,
          action: "deletion.autoResume",
          reason: `no progress for over an hour; automatic resume ${job.resumes + 1} of ${MAX_RESUMES}`,
        })
        continue
      }
      const step = job.stepId ? await ctx.db.system.get(job.stepId) : null
      const error =
        step?.state.kind === "failed"
          ? step.state.error
          : `No progress for over an hour after ${MAX_RESUMES} resumes`
      console.error(`[deletion.resumeStalled] job ${job._id} failed: ${error}`)
      await ctx.db.patch(job._id, { status: "failed", error })
      await logAccess(ctx, {
        ...entry,
        action: "deletion.autoFail",
        reason: `no progress after ${MAX_RESUMES} automatic resumes`,
      })
    }
  },
})

//   npx convex run deletion:retryClerk '{"clerkId":"user_...","operator":"<you>","reason":"<request id>"}'
export const retryClerk = internalMutation({
  args: { clerkId: v.string(), ...operatorArgs },
  handler: async (ctx, { clerkId, ...operator }) => {
    await logOperator(ctx, operator, "deletion.retryClerk", {
      targetType: "user",
      targetHash: await personHash(clerkId),
    })
    const job = await accountJobFor(ctx, clerkId)
    if (!job || job.status !== "clerk_failed") return job?.status ?? null
    await ctx.db.patch(job._id, { status: "clerk", error: undefined })
    await ctx.scheduler.runAfter(0, internal.deletion.deleteClerkUser, { jobId: job._id })
    return "clerk"
  },
})

//   npx convex run deletion:status '{"clerkId":"user_...","operator":"<you>","reason":"<request id>"}'
// A mutation, not a query, so the lookup itself is logged. A finished job
// no longer holds the id, so it is found by its hash.
export const status = internalMutation({
  args: { clerkId: v.string(), ...operatorArgs },
  handler: async (ctx, { clerkId, ...operator }) => {
    const hash = await personHash(clerkId)
    await logOperator(ctx, operator, "deletion.status", { targetType: "user", targetHash: hash })
    const job =
      (await accountJobFor(ctx, clerkId)) ??
      (await ctx.db
        .query("deletionJobs")
        .withIndex("by_subject", (q) => q.eq("subjectHash", hash))
        .order("desc")
        .first())
    if (!job) return null
    return {
      jobId: job._id,
      status: job.status,
      error: job.error ?? null,
      rowsDeleted: job.deleted,
      requestedAt: job._creationTime,
      completedAt: job.completedAt ?? null,
    }
  },
})
