import { v } from "convex/values"
import {
  internalMutation,
  internalQuery,
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server"
import type { UserIdentity } from "convex/server"
import type { Id } from "./_generated/dataModel"
import { ownedOrNull, requireIdentity } from "./guard"
import { extractionResultValidator } from "./schema"

// Storage deletes are not transactional and a missing file throws, so a
// delete that races another (the hourly sweep, a purge that rolled back)
// must not fail the mutation it rides in: the end state is the same.
const releaseFile = async (ctx: MutationCtx, storageId: Id<"_storage">) => {
  await ctx.storage.delete(storageId).catch(() => {})
}

const uploadFor = (ctx: QueryCtx, storageId: Id<"_storage">) =>
  ctx.db
    .query("uploads")
    .withIndex("by_storage", (q) => q.eq("storageId", storageId))
    .unique()

// The file and the record of who uploaded it, together: a file left behind
// without its row could be claimed by someone else.
export const releaseUpload = async (ctx: MutationCtx, storageId: Id<"_storage">) => {
  const upload = await uploadFor(ctx, storageId)
  if (upload) await ctx.db.delete(upload._id)
  await releaseFile(ctx, storageId)
}

export const releaseUploadsOf = async (ctx: MutationCtx, userId: string) => {
  const uploads = await ctx.db
    .query("uploads")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect()
  for (const upload of uploads) await releaseUpload(ctx, upload.storageId)
}

// The one check on a client-supplied storage id. Unclaimed, already
// attached, and someone else's all read the same.
export const ownedUpload = async (
  ctx: QueryCtx,
  identity: UserIdentity,
  storageId: Id<"_storage">
) => {
  const upload = ownedOrNull(identity, await uploadFor(ctx, storageId))
  if (!upload || upload.state.status === "attached") throw new Error("Upload not found")
  return { id: upload._id, state: upload.state }
}

// Names and statuses only — extracted text stays server-side (this is not
// a data room).
export const listByPractice = query({
  args: { practiceId: v.id("practices") },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.practiceId))
    if (!practice) return []
    const materials = await ctx.db
      .query("materials")
      .withIndex("by_practice", (q) => q.eq("practiceId", args.practiceId))
      .collect()
    return materials.map((material) => ({
      materialId: material._id,
      name: material.name,
      status: material.status,
      failureReason: material.failureReason ?? null,
    }))
  },
})

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireIdentity(ctx)
    return await ctx.storage.generateUploadUrl()
  },
})

// Called with the id the upload just returned. Upload urls carry no user, so
// the first claim is what ties a file to its owner; every read refuses a
// file without one.
export const claimUpload = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const existing = await uploadFor(ctx, args.storageId)
    if (existing) {
      if (!ownedOrNull(identity, existing)) throw new Error("Upload not found")
      return
    }
    if (!(await ctx.db.system.get(args.storageId))) throw new Error("Upload not found")
    await ctx.db.insert("uploads", {
      userId: identity.subject,
      storageId: args.storageId,
      state: { status: "unread" },
    })
  },
})

// Runs with the caller's identity (ingest.scopeFromUpload).
export const getOwnedUpload = internalQuery({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => ownedUpload(ctx, await requireIdentity(ctx), args.storageId),
})

// Keeps what the file said. False means the upload was attached, settled, or
// deleted while it was being read, so the file is not the caller's to delete.
export const settleUpload = internalMutation({
  args: { storageId: v.id("_storage"), result: extractionResultValidator },
  handler: async (ctx, args) => {
    const upload = await uploadFor(ctx, args.storageId)
    if (upload?.state.status !== "unread") return false
    await ctx.db.patch(upload._id, { state: args.result })
    return true
  },
})

export const getForExtraction = internalQuery({
  args: { materialId: v.id("materials") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.materialId)
  },
})

export const setExtractionResult = internalMutation({
  args: {
    materialId: v.id("materials"),
    result: extractionResultValidator,
  },
  handler: async (ctx, args) => {
    // The file has served its purpose either way: the text is what every
    // later read uses, and a failed file is re-uploaded, not retried.
    const material = await ctx.db.get(args.materialId)
    if (!material) return
    if (material.storageId) await releaseUpload(ctx, material.storageId)
    await ctx.db.patch(args.materialId, { ...args.result, storageId: undefined })
  },
})

// Uploads from an intake that was abandoned, or removed from its list, never
// reach a material, and reading a file deletes it within minutes of upload.
// So any upload or file older than this is nobody's.
const ORPHAN_FILE_AGE_MS = 24 * 60 * 60 * 1000
const SWEEP_BATCH = 100

// Hourly (convex/crons.ts). Oldest first, bounded per run, no reference
// check: a referenced file is minutes old.
export const sweepOrphans = internalMutation({
  args: { olderThanMs: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const cutoff = Date.now() - (args.olderThanMs ?? ORPHAN_FILE_AGE_MS)
    const uploads = await ctx.db.query("uploads").order("asc").take(SWEEP_BATCH)
    for (const upload of uploads) {
      if (upload._creationTime >= cutoff) break
      await releaseUpload(ctx, upload.storageId)
    }
    const files = await ctx.db.system.query("_storage").order("asc").take(SWEEP_BATCH)
    let deleted = 0
    for (const file of files) {
      if (file._creationTime >= cutoff) break
      await releaseFile(ctx, file._id)
      deleted += 1
    }
    return { deleted }
  },
})

// One-time, CLI-only: release the files of every settled material, from
// before extraction deleted them, and clear the references. Materials
// still extracting keep theirs. Idempotent: run it before the sweep.
//   npx convex run materials:purgeStoredFiles
export const purgeStoredFiles = internalMutation({
  args: {},
  handler: async (ctx) => {
    const materials = await ctx.db.query("materials").collect()
    let released = 0
    for (const material of materials) {
      if (!material.storageId || material.status === "extracting") continue
      await releaseFile(ctx, material.storageId)
      await ctx.db.patch(material._id, { storageId: undefined })
      released += 1
    }
    return { released }
  },
})

export const allSettled = internalQuery({
  args: { practiceId: v.id("practices") },
  handler: async (ctx, args) => {
    const materials = await ctx.db
      .query("materials")
      .withIndex("by_practice", (q) => q.eq("practiceId", args.practiceId))
      .collect()
    return materials.every((material) => material.status !== "extracting")
  },
})
