import { v } from "convex/values"
import {
  action,
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
  type ActionCtx,
  type MutationCtx,
} from "./_generated/server"
import { api, internal } from "./_generated/api"
import type { UserIdentity } from "convex/server"
import type { Doc, Id } from "./_generated/dataModel"
import { claimValidator, gapValidator, groundAudit } from "../src/lib/audit"
import type { Blueprint } from "../src/lib/blueprint"
import { materialFileType, materialsRemaining, validateMaterialFile } from "../src/lib/materials"
import { DECK_EXTRACTION_CAUTION, parseExtractedScope } from "../src/lib/intake"
import { createOpenAI, modelSettings } from "../src/lib/openai"
import { getPack, isPackId, lockedArchetype, variantOf } from "../src/domains/registry"
import { drawCast, resolveCounterpart } from "../src/domains/cast"
import { scopeText, type Scope } from "../src/domains/types"
import type { DomainPack } from "../src/domains/types"
import { priorityValidator } from "./schema"
import { insertSessionForPersona } from "./sessions"
import { ownedUpload, releaseUpload } from "./materials"
import { ownedOrNull, requireIdentity } from "./guard"
import { recordUsage } from "./usage"

const MULTI_MAX_ITEMS = 8
const MULTI_ITEM_CHARS = 80
const TEXT_FALLBACK_CHARS = 60
const MAX_OPEN_ITEMS = 10
const MAX_TOTAL_ITEMS = 30
const AUDIT_PROMPT_CHAR_BUDGET = 60_000
// A quality-tier audit measures well under a minute; a "running" claim
// older than this belongs to a run that never reported.
const AUDIT_CLAIM_TTL_MS = 3 * 60_000

const uploadValidator = v.object({
  storageId: v.id("_storage"),
  name: v.string(),
  size: v.number(),
})

// Inserts each upload as a material. One that autofill already read brings
// its text along; the rest are scheduled for extraction. Returns whether any
// were: if not, no extraction will start the prep stage and the caller must.
// Shared by create and attachMaterials, so the validation is the same on both
// paths: the client validates before uploading, and anything invalid here
// is a bypass, rejected loudly rather than ingested.
const insertMaterials = async (
  ctx: MutationCtx,
  identity: UserIdentity,
  practiceId: Id<"practices">,
  uploads: { storageId: Id<"_storage">; name: string; size: number }[]
): Promise<boolean> => {
  let extracting = false
  for (const upload of uploads) {
    const fileType = materialFileType(upload.name)
    if (fileType === null || validateMaterialFile(upload.name, upload.size) !== null) {
      throw new Error(`Unsupported material: ${upload.name}`)
    }
    const owned = await ownedUpload(ctx, identity, upload.storageId)
    const material = { practiceId, name: upload.name, fileType, size: upload.size }
    if (owned.state.status !== "unread") {
      await ctx.db.insert("materials", { ...material, ...owned.state })
      await ctx.db.delete(owned.id)
      continue
    }
    await ctx.db.patch(owned.id, { state: { status: "attached" } })
    const materialId = await ctx.db.insert("materials", {
      ...material,
      storageId: upload.storageId,
      status: "extracting",
    })
    await ctx.scheduler.runAfter(0, internal.ingest.extract, { materialId })
    extracting = true
  }
  return extracting
}

// The face the user met most recently in each of this pack's archetypes,
// read from their own practices (the by_user prefix covers archived rows
// too). A practice with no sessions has not been "met".
const lastFacedByArchetype = async (
  ctx: MutationCtx,
  userId: string,
  pack: DomainPack
): Promise<Record<string, string>> => {
  const practices = await ctx.db
    .query("practices")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .collect()
  const latest: Record<string, { personaId: string; at: number }> = {}
  for (const practice of practices) {
    if (practice.packId !== pack.id || !practice.personaId || !practice.lastSessionAt) continue
    const counterpart = resolveCounterpart(pack, practice.personaId)
    if (!counterpart) continue
    const current = latest[counterpart.archetypeId]
    if (!current || practice.lastSessionAt > current.at) {
      latest[counterpart.archetypeId] = { personaId: practice.personaId, at: practice.lastSessionAt }
    }
  }
  return Object.fromEntries(Object.entries(latest).map(([id, { personaId }]) => [id, personaId]))
}

// A fresh cast for a practice, seeded from a face it already holds so an
// existing practice never changes who it is with.
const castFor = async (
  ctx: MutationCtx,
  userId: string,
  pack: DomainPack,
  existingPersonaId: string | undefined
): Promise<Record<string, string>> => {
  // A face with no registered avatar can never open a room, so the draw
  // skips it unless an archetype has no registered face at all — then its
  // full cast stays so "No avatar registered" surfaces instead.
  const avatars = await ctx.db
    .query("avatars")
    .withIndex("by_pack_persona", (q) => q.eq("packId", pack.id))
    .collect()
  const registered = new Set(avatars.map((avatar) => avatar.personaId))
  const drawable = { ...pack, personas: pack.personas.filter((p) => registered.has(p.id)) }
  const personas = pack.archetypes.flatMap((archetype) => {
    const faces = drawable.personas.filter((p) => p.archetypeId === archetype.id)
    return faces.length > 0 ? faces : pack.personas.filter((p) => p.archetypeId === archetype.id)
  })
  const cast = drawCast({ ...pack, personas }, await lastFacedByArchetype(ctx, userId, pack), Math.random)
  const existing = existingPersonaId ? resolveCounterpart(pack, existingPersonaId) : null
  if (existing) cast[existing.archetypeId] = existing.id
  return cast
}

export const create = mutation({
  args: {
    packId: v.string(),
    scope: v.record(v.string(), v.union(v.string(), v.array(v.string()))),
    materials: v.optional(v.array(uploadValidator)),
  },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    if (!isPackId(args.packId)) throw new Error("Unknown lane")
    const pack = getPack(args.packId)

    // Scope values are interpolated into every downstream prompt, and the
    // UI can be bypassed — validate against the pack's field list: unknown
    // keys are dropped, free text is clamped, multi values are capped, and
    // fields with a declared vocabulary only accept its labels.
    // The variant is resolved from the raw scope on purpose: an unknown or
    // missing call type resolves to the pre-choice shape, whose only field
    // is the required chooser, so a bypassed client fails on it.
    const variant = variantOf(pack, args.scope)
    const scope: Scope = {}
    for (const field of variant.scopeFields) {
      const raw = args.scope[field.key]
      const labels = field.options?.map((option) => option.label)
      if (field.kind === "multi") {
        if (Array.isArray(raw)) {
          const items = raw
            .slice(0, MULTI_MAX_ITEMS)
            .map((item) => item.trim().slice(0, MULTI_ITEM_CHARS))
          scope[field.key] = labels ? items.filter((item) => labels.includes(item)) : items
        }
      } else if (typeof raw === "string") {
        const value = raw.trim().slice(0, field.maxLength ?? TEXT_FALLBACK_CHARS)
        // Empty means "not chosen" for chip fields, same as the forms send.
        if (field.kind !== "chips" || !labels || value === "" || labels.includes(value)) {
          scope[field.key] = value
        }
      }
      if (field.required && !scope[field.key]) {
        throw new Error(`Missing ${field.label}`)
      }
    }

    const name = scopeText(scope, pack.subjectField)
    if (name.length === 0) throw new Error("Missing a name for this practice")

    // A practice without prep is ready the moment it exists: no read, no
    // audit, and nothing to schedule. It also takes no materials; the form
    // never offers them, so any here is a bypass.
    const uploads = args.materials ?? []
    if (!variant.prep && uploads.length > 0) {
      throw new Error("This practice takes no materials")
    }
    if (materialsRemaining(0) < uploads.length) throw new Error("Too many materials")

    // Every create is a new thread on purpose — "CourtTime · gym pilot" and
    // "CourtTime · school district" are different practices even when the
    // product is the same.
    const cast = await castFor(ctx, identity.subject, pack, undefined)
    const locked = lockedArchetype(pack, variant)
    const practiceId = await ctx.db.insert("practices", {
      userId: identity.subject,
      name,
      packId: pack.id,
      status: variant.prep ? "draft" : "ready",
      scope,
      cast,
      ...(locked ? { personaId: cast[locked.id] } : {}),
    })
    if (!variant.prep) return practiceId

    const extracting = await insertMaterials(ctx, identity, practiceId, uploads)

    // Nothing left to extract means nothing triggers the prep stage until the
    // user reaches its page — start it now so it runs while they confirm and
    // read. (Otherwise ingest.extract schedules it when the last material
    // settles; the claim mutations collapse any double trigger.)
    if (!extracting) {
      await ctx.scheduler.runAfter(
        0,
        pack.prep.kind === "blueprint"
          ? internal.blueprints.runInternal
          : internal.practices.runAuditInternal,
        { id: practiceId }
      )
    }

    return practiceId
  },
})

// The gap map's "add and re-run": new materials join the practice, and
// their last extraction re-runs the audit (ingest.extract). Add-only, and
// the only client path that re-runs a ready audit, so the cap bounds what a
// practice can spend on audits over its life.
export const attachMaterials = mutation({
  args: { practiceId: v.id("practices"), uploads: v.array(uploadValidator) },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.practiceId))
    if (!practice) throw new Error("Practice not found")
    const pack = getPack(practice.packId)
    if (pack.prep.kind !== "audit" || !variantOf(pack, practice.scope).prep) {
      throw new Error("This practice takes no materials")
    }
    if (!practice.audit || practice.audit.status === "running") {
      throw new Error("The audit is still running")
    }
    if (args.uploads.length === 0) throw new Error("Nothing to add")
    const existing = await ctx.db
      .query("materials")
      .withIndex("by_practice", (q) => q.eq("practiceId", args.practiceId))
      .collect()
    if (materialsRemaining(existing.length) < args.uploads.length) {
      throw new Error("Too many materials")
    }
    const extracting = await insertMaterials(ctx, identity, args.practiceId, args.uploads)
    if (!extracting) {
      await ctx.scheduler.runAfter(0, internal.practices.runAuditInternal, {
        id: args.practiceId,
        force: true,
      })
    }
  },
})

// Claim slot for the read: concurrent analyze calls (kick-off plus retry
// clicks) collapse to one paid model call. The TTL lets a claim from a
// crashed action expire so retry still works; a completed read (context
// present) never re-runs — a new brief is a new practice.
const READ_CLAIM_TTL_MS = 60_000

export const claimRead = internalMutation({
  args: { id: v.id("practices") },
  handler: async (ctx, args) => {
    const practice = await ctx.db.get(args.id)
    if (!practice || practice.context) return false
    const now = Date.now()
    const held =
      practice.status === "shaping" &&
      practice.readClaimedAt !== undefined &&
      now - practice.readClaimedAt < READ_CLAIM_TTL_MS
    if (held) return false
    await ctx.db.patch(args.id, { status: "shaping", readClaimedAt: now })
    return true
  },
})

// The blueprint's interview intel — questionPlan, rubric, verifyTopics,
// candidateHooks — is sealed: it all feeds the persona briefing, no client
// component renders any of it, and any public function that returns it is
// client-callable and therefore a leak. The client copy of the practice
// carries only what the prep screens show — the fields are picked, not
// spread, and the return type drops the rest so no caller can quietly grow
// a dependency. Server-side consumers use internal.practices.getFull.
type RedactedBlueprint = Omit<
  Blueprint,
  "questionPlan" | "rubric" | "verifyTopics" | "candidateHooks"
>
type RedactedPractice = Omit<Doc<"practices">, "blueprint"> & {
  blueprint?: RedactedBlueprint
}

const redactBlueprint = (blueprint: Blueprint): RedactedBlueprint => ({
  status: blueprint.status,
  themes: blueprint.themes,
  clarifyingQuestions: blueprint.clarifyingQuestions,
  ...(blueprint.refinement !== undefined ? { refinement: blueprint.refinement } : {}),
  ...(blueprint.failureMessage !== undefined
    ? { failureMessage: blueprint.failureMessage }
    : {}),
})

export const get = query({
  args: { id: v.id("practices") },
  handler: async (ctx, args): Promise<RedactedPractice | null> => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.id))
    if (!practice) return null
    const { blueprint, ...rest } = practice
    return blueprint ? { ...rest, blueprint: redactBlueprint(blueprint) } : rest
  },
})

// The whole practice document, sealed blueprint fields included. Internal =
// server-only: this is the ONLY path on which questionPlan and rubric exist;
// its callers (sessions.generateDebrief, avatars.mint) reach the practice
// through an ownership-scoped session read first.
export const getFull = internalQuery({
  args: { id: v.id("practices") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id)
  },
})

// Everything the sidebar, Home grid, and resume hero need, one query.
// Session-derived values come from the rollup fields denormalized at the
// single writer sites (session insert, setDebrief) — collecting every
// session's full transcript here made this the heaviest query in the app.
// hasLive stays a query: liveness is transient state no counter should own,
// and the indexed .first() reads one document at most.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx)
    const practices = await ctx.db
      .query("practices")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject).eq("archivedAt", undefined))
      .collect()
    const rows = await Promise.all(
      practices.map(async (practice) => {
        const live = await ctx.db
          .query("sessions")
          .withIndex("by_practice_status", (q) =>
            q.eq("practiceId", practice._id).eq("status", "live")
          )
          .first()
        const actionItems = practice.continuity?.actionItems ?? []
        const openItems = actionItems.filter((item) => item.status === "open").length
        return {
          practiceId: practice._id,
          name: practice.name,
          packId: practice.packId,
          // Whether the persona carries the engagement forward; the resume
          // hero's copy hangs on it. Resolved here so the list ships a flag,
          // not every practice's intake.
          remembers: variantOf(getPack(practice.packId), practice.scope).remembers,
          personaId: practice.personaId ?? null,
          pinned: practice.pinned ?? false,
          status: practice.status,
          sessionCount: practice.sessionCount ?? 0,
          hasLive: live !== null,
          openItems,
          // Distinguishes "cleared the list" (✓ badge) from "never had one".
          hasActionItems: actionItems.length > 0,
          lastSessionAt: practice.lastSessionAt ?? null,
          lastActivityAt: practice.lastSessionAt ?? practice._creationTime,
          lastVerdict: practice.lastVerdict ?? null,
          lastQuote: practice.lastQuote ?? null,
        }
      })
    )
    // Pinned first, then recency within each group.
    return rows.sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || b.lastActivityAt - a.lastActivityAt
    )
  },
})

// One-time backfill for the rollup fields on pre-existing practices; new
// rows are kept in sync at the writer sites. Developer-run, once, after
// deploy:
//   npx convex run practices:backfillRollups '{}'
export const backfillRollups = internalMutation({
  args: {},
  handler: async (ctx) => {
    const practices = await ctx.db.query("practices").collect()
    for (const practice of practices) {
      const sessions = await ctx.db
        .query("sessions")
        .withIndex("by_practice", (q) => q.eq("practiceId", practice._id))
        .collect()
      sessions.sort((a, b) => b._creationTime - a._creationTime)
      const latest = sessions[0]
      const latestDebriefed = sessions.find((session) => session.debrief)
      await ctx.db.patch(practice._id, {
        sessionCount: sessions.length,
        ...(latest ? { lastSessionAt: latest._creationTime } : {}),
        ...(latestDebriefed?.debrief
          ? {
              lastVerdict: latestDebriefed.debrief.verdict,
              lastQuote: latestDebriefed.debrief.spokenVerdict.text,
              lastVerdictSessionAt: latestDebriefed._creationTime,
            }
          : {}),
      })
    }
  },
})

// The archived page's rows: slim on purpose, and every archived practice
// at once. The count is bounded by one user's own activity.
export const listArchived = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx)
    const practices = await ctx.db
      .query("practices")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject).gt("archivedAt", 0))
      .order("desc")
      .collect()
    return practices.map((practice) => ({
      practiceId: practice._id,
      name: practice.name,
      packId: practice.packId,
      sessionCount: practice.sessionCount ?? 0,
      lastSessionAt: practice.lastSessionAt ?? null,
      archivedAt: practice.archivedAt ?? 0,
    }))
  },
})

// The sidebar's "Archived" row shows only once something is archived. One
// document read, not the list: the rail runs on every page.
export const hasArchived = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx)
    const first = await ctx.db
      .query("practices")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject).gt("archivedAt", 0))
      .first()
    return first !== null
  },
})

export const setArchived = mutation({
  args: { id: v.id("practices"), archived: v.boolean() },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.id))
    if (!practice) throw new Error("Practice not found")
    await ctx.db.patch(args.id, { archivedAt: args.archived ? Date.now() : undefined })
  },
})

export const setPinned = mutation({
  args: { id: v.id("practices"), pinned: v.boolean() },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.id))
    if (!practice) throw new Error("Practice not found")
    await ctx.db.patch(args.id, { pinned: args.pinned })
  },
})

// Deleting a practice takes the whole thread with it: sessions, uploaded
// materials and their stored files, then the practice row. The client
// always confirms before calling this.
export const remove = mutation({
  args: { id: v.id("practices") },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.id))
    if (!practice) throw new Error("Practice not found")
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_practice", (q) => q.eq("practiceId", args.id))
      .collect()
    for (const session of sessions) await ctx.db.delete(session._id)
    const materials = await ctx.db
      .query("materials")
      .withIndex("by_practice", (q) => q.eq("practiceId", args.id))
      .collect()
    for (const material of materials) {
      if (material.storageId) await releaseUpload(ctx, material.storageId)
      await ctx.db.delete(material._id)
    }
    await ctx.db.delete(args.id)
  },
})

// The returning-user path: one click from Home or the practice header back
// into the room. A still-live session is rejoined rather than duplicated
// (and double-billed); otherwise a fresh session starts with the practice's
// persona — the continuity briefing carries the memory. A practice with no
// sessions yet routes to the counterpart stage instead.
export const continueSession = mutation({
  args: { id: v.id("practices") },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.id))
    if (!practice) throw new Error("Practice not found")
    const live = await ctx.db
      .query("sessions")
      .withIndex("by_practice_status", (q) =>
        q.eq("practiceId", args.id).eq("status", "live")
      )
      .first()
    if (live) return { sessionId: live._id }
    if (!practice.personaId || (practice.sessionCount ?? 0) === 0 || practice.status !== "ready") {
      return { sessionId: null }
    }
    const sessionId = await insertSessionForPersona(
      ctx,
      practice,
      getPack(practice.packId),
      practice.personaId
    )
    return { sessionId }
  },
})

// Practices from before casts get one on first visit to the counterpart
// stage. A practice that already has a cast is a no-op, so a re-render
// never redraws.
export const ensureCast = mutation({
  args: { id: v.id("practices") },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.id))
    if (!practice) throw new Error("Practice not found")
    if (practice.cast) return
    const pack = getPack(practice.packId)
    const cast = await castFor(ctx, identity.subject, pack, practice.personaId)
    const locked = lockedArchetype(pack, variantOf(pack, practice.scope))
    await ctx.db.patch(args.id, {
      cast,
      ...(locked && !practice.personaId ? { personaId: cast[locked.id] } : {}),
    })
  },
})

// The persona ids this user has actually met in a pack: any of their
// practices with that face and at least one session.
export const metFaces = query({
  args: { packId: v.string() },
  handler: async (ctx, args): Promise<string[]> => {
    const identity = await requireIdentity(ctx)
    const practices = await ctx.db
      .query("practices")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect()
    const met = new Set<string>()
    for (const practice of practices) {
      if (practice.packId === args.packId && practice.personaId && (practice.sessionCount ?? 0) > 0) {
        met.add(practice.personaId)
      }
    }
    return [...met]
  },
})

// "Face them again": the only client path that names a persona id, and it
// can only name a face this user has already met in that archetype, on a
// practice with no sessions yet.
export const faceAgain = mutation({
  args: { id: v.id("practices"), personaId: v.string() },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.id))
    if (!practice) throw new Error("Practice not found")
    if ((practice.sessionCount ?? 0) > 0) throw new Error("This practice already has sessions")
    const pack = getPack(practice.packId)
    const counterpart = resolveCounterpart(pack, args.personaId)
    if (!counterpart) throw new Error("Unknown persona")
    const history = await ctx.db
      .query("practices")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect()
    const hasMet = history.some(
      (p) => p.packId === pack.id && p.personaId === args.personaId && (p.sessionCount ?? 0) > 0
    )
    if (!hasMet) throw new Error("Not a face you have met")
    const cast = { ...(practice.cast ?? (await castFor(ctx, identity.subject, pack, practice.personaId))) }
    cast[counterpart.archetypeId] = counterpart.id
    // The practice's own face follows the swap only when it is that archetype.
    const current = practice.personaId ? resolveCounterpart(pack, practice.personaId) : null
    const locked = lockedArchetype(pack, variantOf(pack, practice.scope))
    const followsPersona =
      current?.archetypeId === counterpart.archetypeId || locked?.id === counterpart.archetypeId
    await ctx.db.patch(args.id, {
      cast,
      ...(followsPersona ? { personaId: counterpart.id } : {}),
    })
  },
})

// Internal: status transitions are driven by practices.analyze, never the
// client.
export const setStatus = internalMutation({
  args: {
    id: v.id("practices"),
    status: v.union(v.literal("draft"), v.literal("shaping"), v.literal("ready")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status })
  },
})

// Internal: written only by practices.analyze, which filters the model
// output to the pack's contextFields before calling.
export const setContext = internalMutation({
  args: {
    id: v.id("practices"),
    context: v.record(v.string(), v.string()),
    status: v.union(v.literal("draft"), v.literal("shaping"), v.literal("ready")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { context: args.context, status: args.status })
  },
})

export const analyze = action({
  args: { id: v.id("practices") },
  handler: async (ctx, args): Promise<Record<string, string> | null> => {
    await requireIdentity(ctx)
    const practice = await ctx.runQuery(api.practices.get, { id: args.id })
    if (!practice) throw new Error("Practice not found")

    const claimed = await ctx.runMutation(internal.practices.claimRead, { id: args.id })
    if (!claimed) return null

    try {
      const openai = await createOpenAI()
      const settings = modelSettings("fast")
      const pack = getPack(practice.packId)

      const response = await openai.chat.completions.create({
        ...settings,
        messages: [
          { role: "system", content: pack.prompts.analyzeSystem },
          { role: "user", content: pack.prompts.analyzeUser(practice.scope) },
        ],
        response_format: { type: "json_object" },
      })

      await recordUsage(ctx, {
        userId: practice.userId,
        kind: "analyze",
        practiceId: args.id,
        model: settings.model,
        inputTokens: response.usage?.prompt_tokens,
        outputTokens: response.usage?.completion_tokens,
      })

      const content = response.choices[0].message.content
      if (!content) throw new Error("No response from OpenAI")

      // Hold the model to the pack's contract: every declared field, nothing
      // extra stored. The prompts say "each field is a string", but the fast
      // model returns plural fields (openQuestions) as arrays often enough
      // that an array of strings must read as valid — joined, not fatal.
      const parsed = JSON.parse(content) as Record<string, unknown>
      const context: Record<string, string> = {}
      for (const field of pack.contextFields) {
        const value = parsed[field.key]
        if (typeof value === "string") {
          context[field.key] = value
        } else if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
          context[field.key] = value.join("\n")
        } else {
          throw new Error(`Analysis missing ${field.key}`)
        }
      }

      await ctx.runMutation(internal.practices.setContext, {
        id: args.id,
        context,
        status: "ready",
      })

      return context
    } catch (error) {
      // Practices have no failed state, so a thrown analysis must not
      // strand the doc in "shaping" forever — revert to draft and let the
      // wait screen's retry run it again.
      await ctx.runMutation(internal.practices.setStatus, { id: args.id, status: "draft" })
      throw error
    }
  },
})

// Intake extraction: spoken pitch (or deck text) → honest partial scope,
// keyed by the lane's scope fields. No reads, no writes; the user reviews
// and fills gaps before anything is created. An absent key means the
// speaker never said it.
export const extractScope = action({
  args: {
    packId: v.string(),
    pitch: v.string(),
    source: v.union(v.literal("voice"), v.literal("deck")),
  },
  handler: async (ctx, args): Promise<Scope> => {
    const identity = await requireIdentity(ctx)
    if (!isPackId(args.packId)) throw new Error("Unknown lane")
    const pack = getPack(args.packId)
    const openai = await createOpenAI()
    const settings = modelSettings("fast")

    const response = await openai.chat.completions.create({
      ...settings,
      messages: [
        {
          role: "system",
          content:
            pack.prompts.extractScope({ source: args.source, pitch: args.pitch }) +
            (args.source === "deck" ? DECK_EXTRACTION_CAUTION : ""),
        },
      ],
      response_format: { type: "json_object" },
    })

    await recordUsage(ctx, {
      userId: identity.subject,
      kind: "extract_scope",
      model: settings.model,
      inputTokens: response.usage?.prompt_tokens,
      outputTokens: response.usage?.completion_tokens,
    })

    const content = response.choices[0]?.message?.content
    if (!content) throw new Error("Extraction returned nothing")
    return parseExtractedScope(JSON.parse(content), pack.scopeFields)
  },
})

/* ---------- Pre-session audit (the "still unproven" gap map) ---------- */

// Claims a run slot on the embedded audit field. Returns false when an
// audit is already running — or ready, unless force — so concurrent
// triggers collapse to one run.
export const claimAudit = internalMutation({
  args: { id: v.id("practices"), force: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const practice = await ctx.db.get(args.id)
    if (!practice) return false
    const existing = practice.audit
    const now = Date.now()
    if (existing) {
      const stale = existing.claimedAt === undefined || now - existing.claimedAt >= AUDIT_CLAIM_TTL_MS
      if (existing.status === "running" && !stale) return false
      if (existing.status === "ready" && !args.force) return false
      // Keep the previous claims and gaps until the new outcome lands: a
      // forced re-run that fails must not have destroyed the last good map.
      await ctx.db.patch(args.id, {
        audit: { ...existing, status: "running", claimedAt: now, failureReason: undefined },
      })
      return true
    }
    await ctx.db.patch(args.id, {
      audit: { status: "running", claims: [], gaps: [], claimedAt: now },
    })
    return true
  },
})

export const auditInputs = internalQuery({
  args: { id: v.id("practices") },
  handler: async (ctx, args) => {
    const practice = await ctx.db.get(args.id)
    const materials = await ctx.db
      .query("materials")
      .withIndex("by_practice", (q) => q.eq("practiceId", args.id))
      .collect()
    return {
      practice,
      readable: materials.flatMap((material) =>
        material.status === "ready" && material.text
          ? [{ name: material.name, text: material.text }]
          : []
      ),
      unreadableCount: materials.filter((material) => material.status === "failed").length,
      // A re-run's previous gaps, kept on the document through the claim.
      previousGaps: practice?.audit?.gaps ?? [],
    }
  },
})

// Which prep stage this practice's lane runs — lets the scheduler and the
// audit pipeline stay off blueprint-lane practices (and vice versa).
export const prepKind = internalQuery({
  args: { id: v.id("practices") },
  handler: async (ctx, args) => {
    const practice = await ctx.db.get(args.id)
    return practice ? getPack(practice.packId).prep.kind : null
  },
})

export const setAuditOutcome = internalMutation({
  args: {
    id: v.id("practices"),
    outcome: v.union(
      v.object({
        status: v.literal("ready"),
        claims: v.array(claimValidator),
        gaps: v.array(gapValidator),
        closed: v.array(gapValidator),
      }),
      v.object({ status: v.literal("failed"), failureReason: v.string() })
    ),
  },
  handler: async (ctx, args) => {
    const practice = await ctx.db.get(args.id)
    if (!practice) return
    const previous = practice.audit ?? { claims: [], gaps: [], closed: undefined }
    await ctx.db.patch(args.id, {
      audit:
        args.outcome.status === "ready"
          ? {
              status: "ready",
              claims: args.outcome.claims,
              gaps: args.outcome.gaps,
              ...(args.outcome.closed.length > 0 ? { closed: args.outcome.closed } : {}),
            }
          : {
              status: "failed",
              claims: previous.claims,
              gaps: previous.gaps,
              ...(previous.closed ? { closed: previous.closed } : {}),
              failureReason: args.outcome.failureReason,
            },
    })
  },
})

const generateAudit = async (
  ctx: ActionCtx,
  args: { id: Id<"practices">; force?: boolean }
): Promise<void> => {
  // Materials still extracting: don't run a materials-blind audit that
  // would then block the corrective re-run. The last extraction to settle
  // re-triggers this, so declining here loses nothing.
  const settled = await ctx.runQuery(internal.materials.allSettled, { practiceId: args.id })
  if (!settled) return

  // A blueprint-pack practice must never grow an audit field — the claim
  // itself would write one.
  const kind = await ctx.runQuery(internal.practices.prepKind, { id: args.id })
  if (kind !== "audit") return

  const claimed = await ctx.runMutation(internal.practices.claimAudit, {
    id: args.id,
    force: args.force,
  })
  if (!claimed) return

  const fail = (failureReason: string) =>
    ctx.runMutation(internal.practices.setAuditOutcome, {
      id: args.id,
      outcome: { status: "failed", failureReason },
    })

  try {
    const { practice, readable, unreadableCount, previousGaps } = await ctx.runQuery(
      internal.practices.auditInputs,
      { id: args.id }
    )
    if (!practice) {
      await fail("Practice not found.")
      return
    }

    const perMaterialBudget =
      readable.length > 0 ? Math.floor(AUDIT_PROMPT_CHAR_BUDGET / readable.length) : 0
    const materialSections =
      readable.length > 0
        ? readable
            .map(
              (material) =>
                `=== ${material.name} ===\n${material.text.slice(0, perMaterialBudget)}`
            )
            .join("\n\n")
        : "(No readable materials were provided.)"

    const openai = await createOpenAI()
    const settings = modelSettings("quality")
    const pack = getPack(practice.packId)
    if (pack.prep.kind !== "audit") {
      await fail("This practice doesn't use the audit stage.")
      return
    }
    const auditPrompt = pack.prep.prompt

    const response = await openai.chat.completions.create({
      ...settings,
      messages: [
        {
          role: "system",
          content: auditPrompt({
            scope: practice.scope,
            unreadableCount,
            materialSections,
            previousGaps,
          }),
        },
      ],
      response_format: { type: "json_object" },
    })

    await recordUsage(ctx, {
      userId: practice.userId,
      kind: "audit",
      practiceId: args.id,
      model: settings.model,
      inputTokens: response.usage?.prompt_tokens,
      outputTokens: response.usage?.completion_tokens,
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      await fail("The audit model returned nothing. Try again.")
      return
    }

    const { claims, gaps, closed } = groundAudit(JSON.parse(content), readable, previousGaps)
    await ctx.runMutation(internal.practices.setAuditOutcome, {
      id: args.id,
      outcome: { status: "ready", claims, gaps, closed },
    })
  } catch (error) {
    // Fixed message only: failureReason is client-readable, and provider
    // error text can carry key fragments and org details. Raw error goes
    // to the server log.
    console.error("[practices.runAudit]", error)
    await fail("The audit hit an error. Re-run it to try again.")
  }
}

// No public force: a ready audit can't be client-regenerated in a loop
// (metered model spend) — same discipline as blueprints.run. Forced re-runs
// go through runAuditInternal via the CLI.
export const runAudit = action({
  args: { id: v.id("practices") },
  handler: async (ctx, args): Promise<void> => {
    await requireIdentity(ctx)
    // api.practices.get is ownership-scoped: someone else's practice reads
    // as missing, and no model call is spent on it.
    const practice = await ctx.runQuery(api.practices.get, { id: args.id })
    if (!practice) return
    await generateAudit(ctx, { id: args.id })
  },
})

// Scheduler entry: ingest.extract fires this when the last material
// settles. The scheduler runs with no user identity, so it can't go through
// the public, guarded path.
export const runAuditInternal = internalAction({
  args: { id: v.id("practices"), force: v.optional(v.boolean()) },
  handler: generateAudit,
})

/* ---------- Continuity (the working list) ---------- */

// Internal: written only by sessions.generateDebrief after the winning
// debrief write. New items fill the remaining open slots; settled history
// is kept newest-first up to the total cap so the array stays bounded.
export const recordContinuity = internalMutation({
  args: {
    practiceId: v.id("practices"),
    sessionId: v.id("sessions"),
    summary: v.string(),
    actionItems: v.array(v.object({ text: v.string(), priority: priorityValidator })),
  },
  handler: async (ctx, args) => {
    const practice = await ctx.db.get(args.practiceId)
    if (!practice) return
    const existing = practice.continuity?.actionItems ?? []
    const open = existing.filter((item) => item.status === "open")
    const now = Date.now()
    // The debrief prompt is told not to re-emit tracked commitments; this is
    // the server-side backstop for when it does anyway.
    const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim()
    const tracked = new Set(existing.map((item) => normalize(item.text)))
    const fresh = args.actionItems
      .filter((item) => !tracked.has(normalize(item.text)))
      .slice(0, Math.max(0, MAX_OPEN_ITEMS - open.length))
      .map((item, i) => ({
        id: `${args.sessionId}:${i}`,
        text: item.text,
        priority: item.priority,
        status: "open" as const,
        fromSessionId: args.sessionId,
        createdAt: now,
      }))
    const settled = existing
      .filter((item) => item.status !== "open")
      .sort((a, b) => (b.settledAt ?? b.createdAt) - (a.settledAt ?? a.createdAt))
      .slice(0, Math.max(0, MAX_TOTAL_ITEMS - open.length - fresh.length))
    await ctx.db.patch(args.practiceId, {
      continuity: {
        lastSessionSummary: args.summary || practice.continuity?.lastSessionSummary || "",
        actionItems: [...open, ...fresh, ...settled],
        updatedAt: now,
      },
    })
  },
})

// The user settling their own commitment — or undoing a mis-click. Legal
// transitions: open → done/dropped, and done/dropped → open (reopen). An
// unknown, unowned, or same-state item reads as missing.
export const setActionItemStatus = mutation({
  args: {
    practiceId: v.id("practices"),
    itemId: v.string(),
    status: v.union(v.literal("done"), v.literal("dropped"), v.literal("open")),
  },
  handler: async (ctx, args) => {
    const identity = await requireIdentity(ctx)
    const practice = ownedOrNull(identity, await ctx.db.get(args.practiceId))
    if (!practice?.continuity) throw new Error("Not found")
    const target = practice.continuity.actionItems.find((item) => item.id === args.itemId)
    const legal =
      args.status === "open" ? target && target.status !== "open" : target?.status === "open"
    if (!target || !legal) throw new Error("Not found")
    await ctx.db.patch(args.practiceId, {
      continuity: {
        ...practice.continuity,
        actionItems: practice.continuity.actionItems.map((item) =>
          item.id === args.itemId
            ? {
                ...item,
                status: args.status,
                settledAt: args.status === "open" ? undefined : Date.now(),
              }
            : item
        ),
        updatedAt: Date.now(),
      },
    })
  },
})
