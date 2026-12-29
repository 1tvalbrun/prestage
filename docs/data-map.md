# Prestage data map

Every piece of personal data Prestage collects or processes: where it comes from, where it
lives, why, how long it stays, who can touch it, whether it can ever be used for training,
and how it is deleted.

**Rule (apps/app/CLAUDE.md):** any change that adds or alters collected data, a stored field, or a
vendor updates this file in the same step.

**Current state:** `main` at `b16b3a0` plus whatever data-asset steps have landed
(`docs/data-asset-plan.md` §6). Citations are `file:line`.

**Training eligibility today: nothing is eligible.** Every record was collected under
language limiting use to running the service ("Solely to run the service",
`apps/app/src/app/privacy/page.tsx:38`). Until the consent ledger exists and a user answers Yes, all
data is pre-consent and excluded (plan §1, §14).

**Processor key:**
- **Cx** Convex (database, file storage, functions, logs)
- **Ck** Clerk (identity)
- **OA** OpenAI (model calls)
- **Rw** Runway (avatar sessions)
- **AA** AssemblyAI (speech-to-text)
- **Vc** Vercel (hosting, Next route handlers, function logs)

No product-analytics vendor: product events stay in Convex (plan decision IX). Every vendor
account moves to a Prestage-owned account under development@prestageprep.ai before go-live
(plan decision XIII, §9).

**Deletion paths (batched cascade, `apps/app/convex/deletion.ts`, from step 0.1):**
- **DA** = account deletion: `users.deleteAccount`, or `deletion:requestForUser` from the CLI
- **DP** = practice deletion: `practices.remove`

## Stored data

### Account

| Data item | Source | Table.field | Purpose | Retention | Processors | Training | Deletion |
|---|---|---|---|---|---|---|---|
| Clerk user id | automatic (third party: Clerk) | `users.clerkId`; `userId` on practices, sessions, usageEvents, deletionJobs (only while the job runs) | ownership and authorization | until deletion | Cx, Ck | never (identifier) | DA: every row via the registry (`apps/app/convex/deletionRegistry.ts`), then the Clerk user |
| Consent proof: terms version and acceptance time, under a salted hash of the user id | automatic | `consentProofs` (written at DA) | prove which terms applied after deletion | **outlives DA** (pending counsel, plan D8a/D8b) | Cx | never | not deleted by design; drop the table if counsel picks D8b |
| Access log: who ran which operator or cron action, on whom (salted hash), why, and when | automatic (operator CLI, crons) | `accessLog` (`apps/app/convex/accessLog.ts`, step 0.1b): actor, action, reason, and one target shape (a person's hash, a deletion job id, or table names); the time is `_creationTime` | prove who touched whose data (plan §10.3) | **outlives DA** by design; retention `[COUNSEL]` (plan §9) | Cx | never | not deleted; exempt in the registry. No content, no raw Clerk id; reasons refuse email addresses and Clerk ids |
| Deletion job: status, row count, progress time, error text, Clerk id or its keyed hash, and whether the address was queued for removal from the update emails (`emailQueued`, a flag; the address is not kept on the job) | automatic | `deletionJobs` | run, resume, and report the cascade | the raw Clerk id only until `done` (while `running`, `clerk`, `clerk_failed`, or `failed`); at `done` it is replaced by the HMAC keyed by `CONSENT_PROOF_SALT` | Cx | never | the hashed row remains after DA |
| Display name | third party (Clerk, at onboarding) | `users.displayName` (`users.ts:40`) | greeting; internal usage summary | until DA | Cx, Ck | never | DA (row deleted at the request; the Clerk copy at the cascade's end) |
| Email address | third party (Clerk) | not stored in Convex; Clerk only | sign-in | until DA | Ck | never | DA: the Clerk user is deleted as the cascade's final step, best-effort, logged on failure (`apps/app/convex/deletion.ts`, step 0.1). The live Privacy page says so since the 2026-11-03 correction (`privacy/page.tsx:73-74`) |
| Lanes enabled, default lane | user | `users.lanes`, `users.defaultLane` | which practice types to offer | until DA | Cx | never | DA |
| Terms acceptance (time, version) | automatic | `users.termsAcceptedAt`, `users.termsVersion` (`users.ts:43-44`) | clickwrap record | until DA | Cx | never | DA |
| Session cookies | automatic (Clerk) | browser cookies | stay signed in | Clerk session lifetime | Ck | never | sign-out / Clerk |

### Practice (one per thing being rehearsed)

| Data item | Source | Table.field | Purpose | Retention | Processors | Training | Deletion |
|---|---|---|---|---|---|---|---|
| Brief: free-text and chip answers (idea or product name, description, prospect, role, job posting, system name, concerns, etc.) | user (typed, or confirmed after voice or deck extraction) | `practices.scope` (`practices.ts:187`), immutable | every prompt and briefing | until DP/DA | Cx, OA, Rw (in the briefing) | not eligible (pre-consent) | DP, DA |
| Practice name | derived from the brief | `practices.name` | lists, exports | until DP/DA | Cx, Vc (PDF export) | not eligible | DP, DA |
| Read-stage context | automatic (OA) | `practices.context` | prep display, prompts | until DP/DA | Cx, OA | not eligible | DP, DA |
| Evidence audit: claims, gaps, closed | automatic (OA), grounded in the user's materials | `practices.audit` (overwritten each run) | gap map, briefing | until DP/DA | Cx, OA, Rw (gap titles) | not eligible | DP, DA |
| Interview blueprint, including the user's answers to clarifying questions and redirect note | automatic (OA) + user | `practices.blueprint` (overwritten) | prep, briefing, debrief rubric | until DP/DA | Cx, OA, Rw | not eligible | DP, DA |
| Continuity: last-session summary, to-dos and their status | automatic (OA) + user (status changes) | `practices.continuity` (overwritten; settled items capped at 30) | cross-session memory | until DP/DA | Cx, OA, Rw | not eligible | DP, DA |
| Counterpart faces drawn and chosen | automatic | `practices.cast`, `practices.personaId` | who the user rehearses with | until DP/DA | Cx | not eligible | DP, DA |
| Rollups incl. last spoken-verdict quote | automatic | `practices.lastVerdict`, `lastQuote`, `sessionCount`, `lastSessionAt` | home list | until DP/DA | Cx | not eligible | DP, DA |
| Pinned, archived | user | `practices.pinned`, `practices.archivedAt` | organization | until DP/DA | Cx | never | DP, DA |

### Materials (uploaded documents)

| Data item | Source | Table.field | Purpose | Retention | Processors | Training | Deletion |
|---|---|---|---|---|---|---|---|
| Uploaded file (PDF, PPTX, XLSX, DOCX) | user | `_storage` blob via `materials.storageId` | text extraction | **deleted when extraction settles** (`materials.ts:64-69`); unsubmitted uploads swept after 24h (`materials.ts:76-94`) | Cx | not eligible | automatic; DP/DA if still present |
| File name, type, size | user | `materials.name`, `fileType`, `size` | display, citations | until DP/DA | Cx, OA (name in prompts) | not eligible | DP, DA |
| Extracted text (clamped at 80k chars) | derived from the user's upload | `materials.text` (`materials.ts:69`) | audit and blueprint prompts, citation grounding | until DP/DA | Cx, OA (up to 60k chars per prompt) | not eligible | DP, DA |

### Sessions (live rehearsals)

| Data item | Source | Table.field | Purpose | Retention | Processors | Training | Deletion |
|---|---|---|---|---|---|---|---|
| Transcript of what the user said | user speech, transcribed by AA in the browser | `sessions.transcript[]` with `type: "user"` | debrief, orchestration, sign-off check, briefing on reconnect | until DP/DA | Cx, AA (audio), OA, Rw (digest on reconnect) | not eligible | DP, DA |
| Transcript of what the counterpart said | automatic (Rw data channel) | `sessions.transcript[]` with `type: "panelist"` | same | until DP/DA | Cx, Rw, OA | not eligible | DP, DA |
| Turn timing (client clock, measured speech onset) | automatic (browser) | `transcript[].timestamp`, `transcript[].spokenAt` | ordering, idle rule | until DP/DA | Cx | not eligible | DP, DA |
| Speaker label and display name per turn | client-supplied | `transcript[].speaker`, `speakerName` | display | until DP/DA | Cx | n/a | DP, DA |
| Live notes, current topic | automatic (OA) | `sessions.liveNotes`, `currentTopic` | room UI, debrief input | until DP/DA | Cx, OA | not eligible | DP, DA |
| Debrief (incl. verbatim quotes of the user) | automatic (OA) | `sessions.debrief` | the user's feedback | until DP/DA | Cx, OA, Vc (PDF export) | not eligible | DP, DA |
| Counterpart persona snapshot | automatic | `sessions.persona` | who ran the session | until DP/DA | Cx | not eligible | DP, DA |
| Mic check levels (noise and voice dBFS; no device names) | automatic (browser) | `sessions.micCheck` (`schema.ts:46-58`) | calibration | until DP/DA | Cx | not eligible | DP, DA |
| Connect time, room clock, end reason, sign-off stamps | automatic | `connectMs`, `roomStartedAt`, `roomMs`, `endedAt`, `endedReason`, `signOff*` | room control, measurement | until DP/DA | Cx | not eligible | DP, DA |
| Browser tab id (random per tab) | automatic | `sessions.roomClientId` | one live tab per room | until DP/DA | Cx | never | DP, DA |
| Runway realtime session id (latest only) | third party (Rw) | `sessions.runwaySessionId` (overwritten on reconnect) | releasing the session; keys Runway's record | until DP/DA | Cx, Rw | never | DP, DA (the record at Runway is not deleted; plan §5) |

### Usage meter

| Data item | Source | Table.field | Purpose | Retention | Processors | Training | Deletion |
|---|---|---|---|---|---|---|---|
| One row per paid call: kind, model, tokens, cost, user, practice and session ids | automatic | `usageEvents` | cost metering, connect cap | until DP/DA | Cx | never | DP (`by_practice`), DA (`by_user`), from step 0.1 |

## Processed but not stored by Prestage

| Data item | Source | Where it goes | Purpose | Retention | Training | Notes |
|---|---|---|---|---|---|---|
| Microphone audio (intake pitch and room) | user | AA streaming, browser-direct (`apps/app/src/lib/founderTranscription.ts:210-221`); Rw over LiveKit in the room | transcription; the live conversation | per vendor (plan §5); AA set to its shortest retention on the paid Prestage account before go-live (plan decision XII) | Rw: per vendor (unconfirmed). AA: model-training opt-out on the paid Prestage account before go-live (decision XII) | no notice on the intake pitch (plan D10). The AA token is minted by `/api/transcribe/token` today; from step 0.2, by a Convex action, only for a live room the caller owns (decision VIII) |
| Camera video | user | **nowhere**: a local self-view only (`UserTile.tsx:33`); `AvatarProvider video={false}` (`RoomShell.tsx:904`) | self-view | not retained | n/a | |
| Spoken intake pitch transcript | user | OA (`practices.extractScope`) | brief autofill | held in React state, then dropped (`new/page.tsx:123-137`); kept from step 0.4 | not eligible | |
| Deck text for autofill | derived from upload | OA (`ingest.scopeFromUpload`) | brief autofill | dropped (`ingest.ts:84-99`) | not eligible | re-extracted into `materials.text` if submitted |
| Composed avatar briefing (brief, gap titles, sealed blueprint, continuity, transcript digest) | automatic | Rw (`apps/app/convex/avatars.ts:181-245`) | run the counterpart | per Runway | per Runway (unconfirmed) | logged from step 0.2 |
| Prompts and raw model output | automatic | OA | every model call | per OpenAI | OpenAI API data, per its terms (unconfirmed, plan §5) | stored from step 0.2 in `aiCalls`: the full payload for 30 days, then deleted unless the call was training-eligible at capture; the metadata row (kind, model, prompt version, sizes, latency, cost link, success) until DP/DA (plan §10.2, decision IV). Payloads live in Convex file storage, gzip-compressed, and hold material text by reference (material id and hash), never a second copy (decision X) |
| Server logs | automatic | Cx logs, Vc logs | debugging | per vendor (unknown) | never | the one content-bearing log (`apps/app/src/lib/debrief.ts`, unparseable action items) logs a count only from step 0.1. From 0.1c the avatar connect route logs one outcome line per attempt (outcome, status-check count, Runway statuses seen, elapsed ms): no ids, no content |
| Export PDFs | automatic | Vc route `apps/app/src/app/api/export/route.ts` | user download | generated on demand, not stored | never | |

## Planned (proposed in plan §10, not yet built)

Each row moves into the tables above in the step that builds it.

| Data item or processor | Step | What is collected or sent | Retention | Training | Deletion |
|---|---|---|---|---|---|
| **Sentry** (new processor; decision V) | 0.11b, turned on at the flag flip with the 0.11 pages that disclose it | error events: error type, stack traces, route or function name, the HMAC subject hash as user id. Free Developer plan; no session replay, no request or response bodies, no console breadcrumbs, PII scrubbing on, and third-party exception messages replaced by the error type, so no brief, transcript, or material text is sent | per Sentry plan (plan §5) | never | per Sentry; nothing identifies the person without the salt |
| OpenAI moderation (`omni-moderation-latest`), a new purpose on the existing OA processor | 0.14 | brief text, extracted upload text, and the user's turns once per session | per OpenAI (§5) | never | n/a; results kept only as `accessLog` enforcement rows |
| Rate-limit and spend counters (`@convex-dev/rate-limiter`, `@convex-dev/sharded-counter`) | 0.2c | per-user safety counters keyed by Clerk id (live rooms, room-minutes per day, practices per day; decision VI); global daily spend, no user data | the counter's window | never | user-keyed rows registered in the deletion cascade in 0.2c |
| `roomQueue` | 0.2d, **conditional** on Runway's concurrency answer (decision VII) | Clerk id and practice id while waiting for a room | until admitted or abandoned | never | DA; swept when stale |
