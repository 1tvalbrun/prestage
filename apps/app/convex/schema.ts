import { defineSchema, defineTable } from "convex/server"
import { v, type Infer } from "convex/values"
// Explicit .ts extensions so the deletion-registry coverage test can load
// this schema under node's type stripping (src/lib/deletionRegistry.test.ts).
import { claimValidator, gapValidator } from "../src/lib/audit.ts"
import { blueprintValidator } from "../src/lib/blueprint.ts"

// Closed vocabularies the schema enforces so the database — not just the
// code sets that sanitize model output — rejects the value nothing
// downstream can render. Mutations reuse these; one definition.
export const transcriptTypeValidator = v.union(v.literal("user"), v.literal("panelist"))
export const noteTypeValidator = v.union(
  v.literal("follow_up"),
  v.literal("event"),
  v.literal("strong_answer"),
  v.literal("weak_assumption"),
  v.literal("objection")
)
export const priorityValidator = v.union(
  v.literal("high"),
  v.literal("medium"),
  v.literal("low")
)
export const actionItemStatusValidator = v.union(
  v.literal("open"),
  v.literal("done"),
  v.literal("dropped")
)
export type NoteType = Infer<typeof noteTypeValidator>
export type Priority = Infer<typeof priorityValidator>
export type ActionItemStatus = Infer<typeof actionItemStatusValidator>

// One entry per paid provider call. Closed so the meter can't grow
// unclassifiable rows.
export const usageKindValidator = v.union(
  v.literal("extract_scope"),
  v.literal("analyze"),
  v.literal("audit"),
  v.literal("blueprint"),
  v.literal("blueprint_refine"),
  v.literal("orchestrate"),
  v.literal("close_check"),
  v.literal("debrief"),
  v.literal("avatar_connect")
)
export type UsageKind = Infer<typeof usageKindValidator>

// What an accessLog row records (plan §10.3). Each later operator or admin
// entry adds its action here in the step that adds it.
export const accessActionValidator = v.union(
  v.literal("deletion.requestForUser"),
  v.literal("deletion.status"),
  v.literal("deletion.resume"),
  v.literal("deletion.retryClerk"),
  v.literal("deletion.autoResume"),
  v.literal("deletion.autoFail"),
  v.literal("usage.summary"),
  v.literal("avatars.register"),
  v.literal("migrations.sweepOrphanUsage"),
  v.literal("migrations.unsetCloseDeliveredAt")
)
export type AccessAction = Infer<typeof accessActionValidator>

// Whom an accessLog row is about, each shape carrying the identifier it
// needs: a person by salted hash, a deletion job by id (with its person's
// hash when it is an account job), or many users' rows at once (a rollup
// or migration, targetId naming the tables) or app configuration.
const userTarget = { targetType: v.literal("user"), targetHash: v.string() }
const deletionJobTarget = {
  targetType: v.literal("deletionJob"),
  targetId: v.string(),
  targetHash: v.optional(v.string()),
}
const datasetTarget = {
  targetType: v.union(v.literal("dataset"), v.literal("config")),
  targetId: v.string(),
}
export const accessTargetValidator = v.union(
  v.object(userTarget),
  v.object(deletionJobTarget),
  v.object(datasetTarget)
)
export type AccessTarget = Infer<typeof accessTargetValidator>

// "operator:<name>" (self-declared at the CLI) or "cron:<name>". The time
// is the row's _creationTime.
const accessEntry = { actor: v.string(), action: accessActionValidator, reason: v.string() }

// The pre-room mic check's numbers, carried into the session so thresholds
// can be calibrated against how the room actually went. Levels are dBFS
// after the room's own processing; no device names.
export const micCheckValidator = v.object({
  verdict: v.union(
    v.literal("good"),
    v.literal("workable"),
    v.literal("noisy"),
    v.literal("silent")
  ),
  noiseDb: v.number(),
  voiceDb: v.number(),
})

// How a session's room ended (spec: Care Rules). Stamped at conclusion;
// the future quota policy reads it (short/error sessions may not count).
export const endedReasonValidator = v.union(
  v.literal("verdict"), // the panelist signed off (closing read or goodbye) and the room landed on it
  v.literal("goodbye"), // the user signed off (or both did) and the room landed on it
  v.literal("time"),
  v.literal("user"),
  v.literal("idle"),
  v.literal("error")
)
export type EndedReason = Infer<typeof endedReasonValidator>

// Cross-session memory, written at debrief time and read into the next
// session's briefing. Bounded (one summary, ≤10 open items), so it lives
// inline on the practice — the durable thread that links sessions.
export const continuityValidator = v.object({
  lastSessionSummary: v.string(),
  actionItems: v.array(
    v.object({
      id: v.string(),
      text: v.string(),
      priority: priorityValidator,
      status: actionItemStatusValidator,
      fromSessionId: v.id("sessions"),
      createdAt: v.number(),
      // When the item left the open list (done/dropped); absent while open.
      settledAt: v.optional(v.number()),
    })
  ),
  updatedAt: v.number(),
})

// The session's written outcome. Verdict decisions are pack vocabulary
// (pack.verdicts), validated where the value is produced —
// sessions.generateDebrief — because the schema can't know the pack.
export const debriefValidator = v.object({
  title: v.string(),
  verdict: v.string(),
  verdictSummary: v.string(),
  spokenVerdict: v.object({
    speakerId: v.string(),
    speakerName: v.string(),
    text: v.string(),
  }),
  whatHappened: v.string(),
  heldUp: v.array(v.object({ quote: v.string(), why: v.string() })),
  didntHold: v.array(v.object({ text: v.string(), ref: v.optional(v.string()) })),
  // Present only when the session touched regulated territory the
  // interviewer could not vouch for. Optional: existing debriefs without
  // the field remain valid — no migration.
  verifyItems: v.optional(v.array(v.object({ text: v.string() }))),
})

// What reading an uploaded file produced: its text, or why there is none.
export const extractionResultValidator = v.union(
  v.object({ status: v.literal("ready"), text: v.string() }),
  v.object({ status: v.literal("failed"), failureReason: v.string() })
)
export type ExtractionResult = Infer<typeof extractionResultValidator>

export default defineSchema({
  // One row per signed-in person, created at onboarding. lanes is an array
  // on purpose: a user is never locked to one practice lane, even while the
  // UI offers only one. _creationTime serves as createdAt.
  users: defineTable({
    clerkId: v.string(),
    displayName: v.optional(v.string()),
    lanes: v.array(v.string()),
    defaultLane: v.string(),
    // Clickwrap record: when they accepted and which version of /terms.
    // Bump TERMS_VERSION (src/lib/legal.ts) to re-prompt everyone.
    termsAcceptedAt: v.number(),
    termsVersion: v.string(),
  }).index("by_clerk", ["clerkId"]),

  // Which Runway Character plays each pack persona. Rows are written only by
  // the internal register mutation (npx convex run avatars:register); the
  // connect route allowlists against by_runway, and session creation
  // resolves the avatar id for a persona here.
  avatars: defineTable({
    packId: v.string(),
    personaId: v.string(),
    runwayAvatarId: v.string(),
  })
    .index("by_pack_persona", ["packId", "personaId"])
    .index("by_runway", ["runwayAvatarId"]),

  // The durable coaching thread: one brief, one persona, many sessions.
  // userId is the owner's Clerk subject, stamped once at insert and never
  // changed — same on sessions/materials.
  practices: defineTable({
    userId: v.string(),
    name: v.string(),
    packId: v.string(),
    // Chosen at the meet step; sessions snapshot the full persona.
    personaId: v.optional(v.string()),
    // The face drawn for each archetype in the pack, keyed by archetype id.
    // Drawn once by the server when the practice is created; never set from
    // a client-supplied persona id. Optional: rows from before casts get one
    // lazily (practices.ensureCast).
    cast: v.optional(v.record(v.string(), v.string())),
    // Pinned practices sort to the top of their lane.
    pinned: v.optional(v.boolean()),
    // Set when the user archives the practice: out of the home page and
    // the sidebar, everything kept, restorable. Absent means active.
    archivedAt: v.optional(v.number()),
    status: v.union(v.literal("draft"), v.literal("shaping"), v.literal("ready")),
    // What the user brought in, keyed by the pack's scopeFields. Keys and
    // sizes are validated in practices.create against the pack.
    scope: v.record(v.string(), v.union(v.string(), v.array(v.string()))),
    // The shaping extraction, keyed by the pack's contextFields.
    context: v.optional(v.record(v.string(), v.string())),
    // Claim stamp for the read: concurrent analyze calls inside the TTL
    // collapse to one paid model call (practices.claimRead).
    readClaimedAt: v.optional(v.number()),
    // Pre-session evidence audit ("still unproven"). Claims carry citations
    // grounding verified against extracted material text.
    audit: v.optional(
      v.object({
        status: v.union(v.literal("running"), v.literal("ready"), v.literal("failed")),
        claims: v.array(claimValidator),
        gaps: v.array(gapValidator),
        // Previous gaps the latest materials resolved (a re-run only).
        closed: v.optional(v.array(gapValidator)),
        // When the current run claimed its slot; a run that never reports
        // is re-claimable after the TTL (practices.claimAudit).
        claimedAt: v.optional(v.number()),
        failureReason: v.optional(v.string()),
      })
    ),
    // The interview lane's prep artifact: themes and clarifying questions
    // are shown to the user; questionPlan and rubric are sealed (stored
    // here, never rendered client-side). Only blueprint-prep lanes write
    // it. Ownership and fail-closed reads are inherited from the practice
    // document — no new tables, no new indexes.
    blueprint: v.optional(blueprintValidator),
    continuity: v.optional(continuityValidator),
    // Home-list rollups, denormalized at the single writer sites — session
    // insert (sessions.insertSessionForPersona) and the debrief write
    // (sessions.setDebrief) — so practices.list never collects transcripts.
    // Optional: rows from before the one-time rollup backfill lack them.
    sessionCount: v.optional(v.number()),
    lastSessionAt: v.optional(v.number()),
    lastVerdict: v.optional(v.string()),
    lastQuote: v.optional(v.string()),
    // Creation time of the session lastVerdict came from: setDebrief's
    // out-of-order guard (a retried older debrief must not overwrite the
    // newest session's verdict).
    lastVerdictSessionAt: v.optional(v.number()),
    // userId alone serves the ownership reads; the second field lets the
    // active list and the archived list each range past the other's rows.
  }).index("by_user", ["userId", "archivedAt"]),

  // One live conversation with the practice's persona, debrief embedded —
  // a session without a debrief either is live or ended without a verdict.
  sessions: defineTable({
    practiceId: v.id("practices"),
    userId: v.string(),
    persona: v.object({
      id: v.string(),
      archetypeId: v.string(),
      name: v.string(),
      role: v.string(),
      tone: v.string(),
      avatarId: v.string(),
    }),
    transcript: v.array(
      v.object({
        speaker: v.string(),
        speakerName: v.string(),
        text: v.string(),
        timestamp: v.number(),
        // Measured speech onset (wall-clock ms). Entries arrive out of
        // speech order — finals land long after speaking begins — so
        // consumers sort on this, falling back to timestamp (write time).
        spokenAt: v.optional(v.number()),
        type: transcriptTypeValidator,
      })
    ),
    liveNotes: v.array(
      v.object({
        type: noteTypeValidator,
        text: v.string(),
        timestamp: v.number(),
      })
    ),
    // What's being discussed right now (orchestrator-written, ≤5 words) —
    // feeds the room's topic chip.
    currentTopic: v.optional(v.string()),
    // Debounce stamp: transcript entries arrive in bursts and the
    // orchestrator reads the last 12 turns anyway, so one look per window
    // is enough (sessions.claimOrchestrate).
    lastOrchestratedAt: v.optional(v.number()),
    // Retired 2026-09-07 in favor of signOff; kept optional for documents
    // written before then. Never written or read. Unset by
    // migrations:unsetCloseDeliveredAt, then removed from the schema once
    // that has run on every deployment.
    closeDeliveredAt: v.optional(v.number()),
    // The sign-off protocol's stamp, reconciled by every check
    // (sessions.reconcileSignOff): who signed off, when the stamp landed,
    // and the spoken time of the last line the check saw, so the room can
    // tell a reply that already happened from one still to come.
    signOff: v.optional(
      v.object({
        by: v.union(v.literal("user"), v.literal("panelist"), v.literal("both")),
        at: v.number(),
        turnAt: v.number(),
      })
    ),
    // "Keep going" on the ribbon: the check ignores everything spoken
    // before this, so the same goodbye cannot re-stamp.
    signOffDismissedAt: v.optional(v.number()),
    // Throttle stamp for the paid sign-off check (sessions.claimSignOffCheck).
    lastSignOffCheckAt: v.optional(v.number()),
    // Server-observed connect time (route start to avatar READY), so
    // production connects are measured.
    connectMs: v.optional(v.number()),
    micCheck: v.optional(micCheckValidator),
    // Room clock anchor: stamped once at the first successful avatar connect
    // claim, never updated. All landing math derives from it (src/lib/roomClock).
    roomStartedAt: v.optional(v.number()),
    // This session's room budget, stamped at insert from the practice's
    // variant. Sessions from before the field ran the default (ROOM_MS).
    roomMs: v.optional(v.number()),
    // Latest connecting browser tab; a mismatched live tab yields the room
    // instead of minting a competing avatar session.
    roomClientId: v.optional(v.string()),
    // Latest connect's Runway realtime-session id; keys Runway's post-session
    // conversation record (transcript + tool-call history) for auditing.
    // Latest connect wins — retries overwrite.
    runwaySessionId: v.optional(v.string()),
    endedReason: v.optional(endedReasonValidator),
    // Claim stamp for the debrief: concurrent generateDebrief calls inside
    // the TTL collapse to one paid model call (sessions.claimDebrief).
    debriefClaimedAt: v.optional(v.number()),
    status: v.union(v.literal("live"), v.literal("concluded")),
    endedAt: v.optional(v.number()),
    debrief: v.optional(debriefValidator),
  })
    .index("by_practice", ["practiceId"])
    .index("by_practice_status", ["practiceId", "status"])
    .index("by_user", ["userId"]),

  // The usage meter: one row per paid provider call, written server-side at
  // the call site. costUsd is the cost known at write time (OpenAI tokens,
  // Runway connect fee); avatar minutes are estimated at rollup from
  // session durations (usage.summary). Read only by the internal summary
  // query — never client-listed. by_session_kind backs the per-session
  // connect cap (usage.claimAvatarConnect); by_user and by_practice are the
  // deletion cascade's reads (convex/deletion.ts).
  usageEvents: defineTable({
    userId: v.string(),
    practiceId: v.optional(v.id("practices")),
    sessionId: v.optional(v.id("sessions")),
    kind: usageKindValidator,
    model: v.optional(v.string()),
    inputTokens: v.optional(v.number()),
    outputTokens: v.optional(v.number()),
    costUsd: v.number(),
  })
    .index("by_session_kind", ["sessionId", "kind"])
    .index("by_user", ["userId"])
    .index("by_practice", ["practiceId"]),

  // Who uploaded a file that no practice has finished reading yet. Convex
  // storage has no owner of its own, so this row is what every read of an
  // uploaded file is authorized against (materials.ownedUpload). Intake
  // reads the file before a practice exists, so the result waits here until
  // practices.create moves it onto a material. Abandoned rows are swept.
  uploads: defineTable({
    userId: v.string(),
    storageId: v.id("_storage"),
    state: v.union(
      v.object({ status: v.literal("unread") }),
      // A material took the unread file; its extraction owns the file now.
      v.object({ status: v.literal("attached") }),
      // Read, and the file deleted.
      extractionResultValidator
    ),
  })
    .index("by_storage", ["storageId"])
    .index("by_user", ["userId"]),

  // Addresses of deleted accounts still to be removed from the update emails
  // (convex/updateEmails.ts). Written in the deletion's own transaction, so
  // a Resend outage can neither block the deletion nor lose the removal. A
  // row holds the address only until Resend confirms, then it is deleted.
  emailRemovals: defineTable({ email: v.string() }),

  // Extracted text from intake materials, keyed to a practice. Text is
  // consumed by the audit pipeline server-side and never listed back to the
  // client wholesale (this is not a data room). The uploaded file itself is
  // deleted the moment extraction settles: only the text is retained.
  materials: defineTable({
    practiceId: v.id("practices"),
    // Present only while extraction is pending.
    storageId: v.optional(v.id("_storage")),
    name: v.string(),
    fileType: v.union(
      v.literal("pdf"),
      v.literal("pptx"),
      v.literal("xlsx"),
      v.literal("docx")
    ),
    size: v.number(),
    status: v.union(v.literal("extracting"), v.literal("ready"), v.literal("failed")),
    failureReason: v.optional(v.string()),
    text: v.optional(v.string()),
  }).index("by_practice", ["practiceId"]),

  // One row per deletion cascade (convex/deletion.ts). userId is the owner's
  // Clerk id, set on account jobs only and held until done (running, clerk,
  // clerk_failed, failed); at done it is replaced by subjectHash, the
  // salted hash the operator's status lookup uses. progressAt, stepId, and
  // resumes back the hourly stalled-job check (deletion.resumeStalled). practiceId is the practice whose rows are
  // being cleared; its own row is already gone.
  deletionJobs: defineTable({
    kind: v.union(v.literal("account"), v.literal("practice")),
    userId: v.optional(v.string()),
    practiceId: v.optional(v.id("practices")),
    subjectHash: v.optional(v.string()),
    status: v.union(
      v.literal("running"),
      v.literal("clerk"),
      v.literal("done"),
      v.literal("clerk_failed"),
      v.literal("failed")
    ),
    deleted: v.number(),
    // When the job last scheduled a step, and that step's scheduler id.
    progressAt: v.number(),
    stepId: v.optional(v.id("_scheduled_functions")),
    // Automatic resumes so far; past the cap the job is marked failed.
    resumes: v.number(),
    // Why it failed, from the stalled step's scheduler record.
    error: v.optional(v.string()),
    completedAt: v.optional(v.number()),
    // An account job's address has been queued for removal from the update
    // emails (emailRemovals), so it is never queued twice. The address
    // itself is not kept here.
    emailQueued: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"])
    .index("by_subject", ["subjectHash"])
    .index("by_status_progress", ["status", "progressAt"]),

  // What a deleted account agreed to, kept so the terms that applied can be
  // shown later (plan §11, pending counsel). No content and no raw id: the
  // subject is a salted hash of the Clerk id (src/lib/subjectHash.ts).
  // Written only by the deletion request; never client-read.
  consentProofs: defineTable({
    subjectHash: v.string(),
    kind: v.literal("terms"),
    granted: v.boolean(),
    version: v.string(),
    at: v.number(),
  }),

  // Append-only record of every operator and cron action on user data
  // (plan §10.3). No content and no raw Clerk id: a person is targetHash,
  // the same salted hash as consentProofs. Written only by logAccess
  // (convex/accessLog.ts), which has no update or delete counterpart.
  // Outlives deletion by design. No index yet: the first step that looks
  // entries up by person adds by_target ["targetHash"].
  accessLog: defineTable(
    v.union(
      v.object({ ...accessEntry, ...userTarget }),
      v.object({ ...accessEntry, ...deletionJobTarget }),
      v.object({ ...accessEntry, ...datasetTarget })
    )
  ),
})
