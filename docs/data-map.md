# Prestage data map

Every piece of personal data Prestage collects or processes: where it comes from, where it
lives, why, how long it stays, who can touch it, whether it can ever be used for training,
and how it is deleted.

**Rule (CLAUDE.md):** any change that adds or alters collected data, a stored field, or a
vendor updates this file in the same step.

**Current state:** `main` at `b16b3a0` plus whatever data-asset steps have landed
(`docs/data-asset-plan.md` §6). Citations are `file:line`.

**Training eligibility today: nothing is eligible.** Every record was collected under
language limiting use to running the service ("Solely to run the service",
`src/app/privacy/page.tsx:38`). Until the consent ledger exists and a user answers Yes, all
data is pre-consent and excluded (plan §1, §14).

**Processor key:**
- **Cx** Convex (database, file storage, functions, logs)
- **Ck** Clerk (identity)
- **OA** OpenAI (model calls)
- **Rw** Runway (avatar sessions)
- **AA** AssemblyAI (speech-to-text)
- **Vc** Vercel (hosting, Next route handlers, function logs)

**Deletion paths:**
- **DA** = account deletion, `users.deleteAccount` (`convex/users.ts:70-103`)
- **DP** = practice deletion, `practices.remove` (`convex/practices.ts:455-476`)

## Stored data

### Account

| Data item | Source | Table.field | Purpose | Retention | Processors | Training | Deletion |
|---|---|---|---|---|---|---|---|
| Clerk user id | automatic (third party: Clerk) | `users.clerkId`; `userId` on practices, sessions, usageEvents | ownership and authorization | until deletion | Cx, Ck | never (identifier) | DA; **usageEvents copies survive** (plan §F, fixed in 0.1) |
| Display name | third party (Clerk, at onboarding) | `users.displayName` (`users.ts:40`) | greeting; internal usage summary | until DA | Cx, Ck | never | DA |
| Email address | third party (Clerk) | not stored in Convex; Clerk only | sign-in | Clerk account lifetime | Ck | never | survives DA by design (`privacy/page.tsx:73-74`) |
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
| One row per paid call: kind, model, tokens, cost, user, practice and session ids | automatic | `usageEvents` (`schema.ts:301-310`) | cost metering, connect cap | **indefinite: never deleted** | Cx | never | **none today**; fixed in step 0.1 |

## Processed but not stored by Prestage

| Data item | Source | Where it goes | Purpose | Retention | Training | Notes |
|---|---|---|---|---|---|---|
| Microphone audio (intake pitch and room) | user | AA streaming, browser-direct (`src/lib/founderTranscription.ts:210-221`); Rw over LiveKit in the room | transcription; the live conversation | per vendor (plan §5) | per vendor (unconfirmed) | no notice on the intake pitch (plan D10) |
| Camera video | user | **nowhere**: a local self-view only (`UserTile.tsx:33`); `AvatarProvider video={false}` (`RoomShell.tsx:904`) | self-view | not retained | n/a | |
| Spoken intake pitch transcript | user | OA (`practices.extractScope`) | brief autofill | held in React state, then dropped (`new/page.tsx:123-137`); kept from step 0.4 | not eligible | |
| Deck text for autofill | derived from upload | OA (`ingest.scopeFromUpload`) | brief autofill | dropped (`ingest.ts:84-99`) | not eligible | re-extracted into `materials.text` if submitted |
| Composed avatar briefing (brief, gap titles, sealed blueprint, continuity, transcript digest) | automatic | Rw (`convex/avatars.ts:181-245`) | run the counterpart | per Runway | per Runway (unconfirmed) | logged from step 0.2 |
| Prompts and raw model output | automatic | OA | every model call | per OpenAI | OpenAI API data, per its terms (unconfirmed, plan §5) | stored from step 0.2 |
| Server logs, including some content fragments (`src/lib/debrief.ts:170-173`) | automatic | Cx logs, Vc logs | debugging | per vendor (unknown) | never | content logging removed in step 0.1 |
| Export PDFs | automatic | Vc route `src/app/api/export/route.ts` | user download | generated on demand, not stored | never | |
