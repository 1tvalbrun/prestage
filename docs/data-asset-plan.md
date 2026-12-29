# Prestage data-asset audit and implementation plan

Status: **approved, with the changes in the decisions log below.** Implementation happens
on `feature/data-asset-foundation`, branched from `main` at `b16b3a0`, one step at a time.
Each step is staged, never committed, and reviewed before the next begins.

The audit was written on 2026-10-20 against `feature/counterpart-casts`. That branch has
since merged to `main` (`30349ab`, `b16b3a0`). Every `file:line` citation spot-checked on
2026-11-03 still matches `main`. Where the code cannot settle a question, the plan says so
and lists it under Vendor questions or Open questions.

All legal and disclosure text here is **DRAFT FOR COUNSEL**. It is not final language, and
none of it goes live before an attorney reviews it. Draft text names **Prestage Inc.**
(Delaware C corp, separate from Mayday Media LLC) as operator and data controller.

**Nothing blocks on incorporation or counsel (addendum A).** Everything is built now.
Anything that needs the company to exist, approved copy, a vendor answer, or billing ships
behind the `LEGAL_V2_ENABLED` flag or as a tracked placeholder. Going live is then a config
flip plus a copy swap. Every placeholder is listed in §9, the Go-live checklist.

**§10, the consumer-scale review (2026-11-10), is reviewed.** The decisions on it are IV–XIII
in the decisions log. Where it amends an earlier section (§3 conventions and items 3, 10,
and 13, D6, D7, D9, §5, §6, §9), the amendment is marked "§10" or with its decision number
in place.

## Decisions log (2026-11-03)

| # | Decision | Where it lands |
|---|---|---|
| 1 | All draft legal text names Prestage Inc. Today the live pages name **Mayday Media LLC** as operator and data controller. That comes from one constant, `LEGAL_ENTITY` (`apps/app/src/lib/legal.ts:6`), used at `terms/page.tsx:11, 59, 77`, `privacy/page.tsx:11`, and `LegalShell.tsx:16`. The contact address is `development@mediabymayday.com` (`terms/page.tsx:123-124`, `privacy/page.tsx:13-14, 100-101`). *Amended by B:* the new pages are built now, behind the flag; the live pages stay unchanged until it flips. | §4, step 0.11 |
| 2 | At launch the consent UI shows only two choices: **Training** and **Outcome follow-ups**. Training is a required yes/no at onboarding with neither option preselected, and the app behaves identically either way. Audio retention is a stored field with no UI. The research program is deferred, with no UI and no schema. | §1, §14, step 0.3 |
| 3 | The in-app outcome card moves into Tier 0 (step 0.12). Email outcomes stay in Tier 1, sent from prestageprep.ai on a Prestage-owned Resend account. | §8, §6 |
| 4 | Build every non-consent Tier 0 step now, in parallel with counsel review. Only the 0.3 UI copy (step 0.3b) and the 0.11 republish wait on counsel. Anything captured before consent ships is stamped pre-consent and excluded from training. | §1, §6, §7 |
| 5 | Run the turns migration now, while prod is small. | §5, §7 |
| 6 | Work only on `feature/data-asset-foundation`. | — |
| 7 | **No regex** in any new code or design, including §12. Use plain string and length checks. If a pattern seems unavoidable, stop and ask first. Existing regexes in code this work doesn't touch stay as they are. | conventions, §12 |
| 8 | Lane training exclusion is a pack setting, not an audit-only special case, so any lane with third-party confidential or health data can default to excluded the same way. | §1 |
| 9 | Keep this file current as decisions change. | — |

**Addendum (2026-11-03, after the plan update):**

| # | Decision | Where it lands |
|---|---|---|
| A | Nothing blocks on incorporation or counsel. Build everything now. Whatever depends on the company existing, approved copy, vendor answers, or billing ships behind `LEGAL_V2_ENABLED` or as a placeholder, and every placeholder is tracked in the Go-live checklist. | conventions, §9 |
| B | The operator and controller is Prestage Inc. (Delaware C corp). `LEGAL_ENTITY` reads from one config value. The new pages use privacy@prestageprep.ai and support@prestageprep.ai. The current live pages stay unchanged until the flag flips. 0.3b and 0.11 are built fully now, behind the flag, with the DRAFT FOR COUNSEL copy as placeholder text. | §1, §4, steps 0.3b and 0.11 |
| C | Feedback expands and stays in Tier 0: (1) 0.9 as planned; (2) a session review view that rates any counterpart turn (fair or off-base, optional tag and note); (3) after an outcome is reported, the outcome card asks per didn't-hold item and to-do whether it came up or mattered. That real-world grading signal feeds calibration. | §8, §9, §13 |
| D | `docs/data-map.md` lists every piece of personal data collected. A CLAUDE.md rule requires every data, field, or vendor change to update it in the same step. | docs/data-map.md, apps/app/CLAUDE.md |
| E | Download my data: a Tier 0 step for a user-initiated export, built as a background job producing a downloadable file, gated by requireIdentity. Internal-only tables (assessments, aiCalls) are excluded, and that exclusion is a counsel question. | §16, step 0.13 |
| F | Terms drafts for acceptable use, AI disclaimer, limitation of liability, governing law, eligibility (18+, with a confirmation at onboarding behind the flag), and a billing placeholder. | §4 D12–D17 |
| G | Legal page hygiene: a visible "Last updated" date, every published version archived and viewable, and Terms and Privacy linked from the footer, the onboarding clickwrap, and Settings. | §4, step 0.11 |
| H | A privacy requests runbook for requests sent to privacy@prestageprep.ai. | docs/privacy-requests.md |

**2026-11-03, after the 0.1 review:**

| # | Decision | Where it lands |
|---|---|---|
| I | The live Privacy page's Clerk sentence is corrected now (`privacy/page.tsx:73-74`): the sign-in account is deleted too. Only that sentence changed, and no re-acceptance is needed, because the correction is in the user's favor. 0.11 archives this text as its own published version, distinct from the original `2026-08-03` text. | live page, step 0.11 |
| II | Settings copy: while access is invite-only, returning after deletion requires a new invitation. Invite-only is a Clerk dashboard setting with no code flag, so the line states it plainly. | `settings/page.tsx` |
| III | A deletion job holds the raw Clerk id only while pending or `clerk_failed`. At `done` it is replaced by its `CONSENT_PROOF_SALT` hash, and `deletion:status` finds it by hashing the id given. | §11, data map, runbook |

**2026-11-10, after the §10 consumer-scale review:**

| # | Decision | Where it lands |
|---|---|---|
| IV | Raw AI payloads of records that are not training-eligible are kept 30 days. Then the payload text is deleted and the metadata row stays (model, latency, cost, success). Training-eligible records keep the full payload. | §10.2, §3 item 3, D7, data map |
| V | Error tracking is **Sentry**, on the free Developer plan, with content capture fully off: no session replay, no request or response bodies, PII scrubbing on, so no brief, transcript, or material text can reach it. It is **not built yet**. Step 0.1c moves later as **0.11b**, shipping with the 0.11 pages that disclose it, before public launch. | §10.9, §6, §9, D6, data map |
| VI | **Safety limits**, the same for every user, each adjustable in the Convex env with no code change: 1 live room per user at a time, 60 room-minutes per user per day, 20 new practices per user per day, and a $50 global daily spend cap. When the cap trips, new rooms are refused first; debriefs, deletion, and export never are. These are **safety ceilings** against abuse and runaway cost, **not plan entitlements**. Per-tier entitlements are a separate design in the billing step and sit on top of them. | §3 conventions, §10.4, step 0.2c, §9 |
| VII | The waiting line (0.2d) is deferred until Runway answers on concurrency, and stays in the plan as conditional. Now, 0.1b fixes the room copy so it never claims a queue position that doesn't exist, and shows an honest "busy, try again shortly" state. Testing (2026-11-23) found that state unreachable, because Runway does not flag a waiting session `queued` when the slot is taken; the capacity check and the no-retry rule that would make it reachable (§10.8 items 5 and 6) are conditional with 0.2d. | §10.8, steps 0.1b, 0.1c and 0.2d |
| VIII | AssemblyAI token minting moves into Convex. A token is issued only for a live room the caller owns, and counts against the safety limits. | §10.1, §10.4, step 0.2 |
| IX | No third-party product analytics (e.g. Mixpanel) for now. The in-house `events` table (0.10) and the dashboard (1.2) cover it. | §3 item 10 |
| X | Storage efficiency, from 0.2 on: raw AI payloads go to file storage, never inline database fields, compressed before storing. Stored prompts hold references to material text (id and hash) plus the call-specific parts, never a copy of the material, so a prompt can be rebuilt without storing the same document on every call. The 1.2 dashboard reports storage per active user (database and file storage). | §3 conventions and items 3 and 13, §10.2, §10.7 |
| XI | Runway concurrency is a **go-live blocker**. Prestage is applying to the Runway Builders Program (Tier 5 access), with Runway enterprise sales as the next step if needed. | §5, §9 |
| XII | AssemblyAI moves to a paid, Prestage-owned account (development@prestageprep.ai) with model-training opt-out on and the shortest retention, and the app's API key is swapped to it. The opt-out and retention controls require a paid plan. | §5, §9, data map |
| XIII | Every Prestage vendor account (Runway, AssemblyAI, Convex, Clerk, Vercel, Resend, OpenAI) moves from Mayday addresses to development@prestageprep.ai. New accounts, Sentry included, are opened there from the start. | §9 |

Answers to the open questions are recorded in §8.

---

## 1. Executive summary

### Top risks

1. **The current terms forbid the target use.** Privacy says data is used "Solely to run the
   service" (`apps/app/src/app/privacy/page.tsx:38`). Terms grant only "the limited license needed to
   operate the service" (`apps/app/src/app/terms/page.tsx:37-39`). Nothing in either covers training,
   research, licensing, or transfer of the data itself. Every existing record was collected
   under that promise. Using it for training would require a retroactive terms change, which
   is the pattern FTC staff has warned against.
2. **Deletion does not match the promise.** `usageEvents` survive both account deletion and
   practice deletion (`apps/app/convex/users.ts:70-103`, `apps/app/convex/practices.ts:455-476`). There is no
   `by_user` index to find them (`apps/app/convex/schema.ts:310`). Dev already holds 155 usage rows
   pointing at deleted practices. Both deletes also run as a single unbounded transaction,
   which will fail once a user has enough data.
3. **The most valuable raw signal is discarded at capture.** The spoken intake pitch exists
   only in React state (`apps/app/src/app/(flow)/simulation/new/page.tsx:123-137`). Raw model output is
   never stored; the code says so itself (`apps/app/src/lib/debrief.ts:164-167`). Avatar audio-onset
   timing and user turn end times are measured in the browser and then thrown away
   (`apps/app/src/lib/founderTranscription.ts:17-19, 93-96`,
   `apps/app/src/components/simulation/room/SessionStatusBridge.tsx:44-53`).
4. **Prep artifacts are overwritten in place.** The audit, blueprint, continuity, and Runway
   session id all keep only the latest value (§B). A session therefore cannot be replayed
   against the prep it was actually briefed with.
5. **No consent state exists beyond one clickwrap version.** `users.termsVersion` is set once
   and never re-prompted (`apps/app/convex/users.ts:37-45`). The schema comment says bumping the
   version re-prompts users (`apps/app/convex/schema.ts:123`), but no code does that. Nothing is
   recorded per practice or per session.
6. **The processor list is incomplete.** The app is deployed on Vercel (`apps/app/vercel.json:2`),
   but Vercel is not on the processor list (`apps/app/src/app/privacy/page.tsx:46-52`). Convex
   logs also receive user content: `apps/app/src/lib/debrief.ts:170-173` logs up to 500 characters of
   model output.

### Top gaps against the target state

- Missing: consent ledger, raw-input retention for speech, AI call log, version history,
  turn table with timing, hidden assessment, event capture, outcomes, feedback, product
  events, admin dashboard.
- Partial: deletion, deck-text retention (`materials.text` survives; autofill-only uploads
  do not), prompt organization (prompts live in modules and are pinned by tests, but carry
  no version).

### What the beta data is worth

Prod holds 8 users, 9 practices, 7 sessions, and 2 debriefs (§I). All of it was collected
under terms version `2026-08-03`, and none of it with training consent. Excluding it from
training costs essentially nothing, so the plan treats it as permanently excluded (§14).

---

## 2. Phase 1 inventory

### A. Data inventory

Legend: **W** = where written. **Overwrite** = replaced in place. **Delete** = deleted by
what.

#### `users` (`apps/app/convex/schema.ts:117-126`)

| Field | Stores | W | Overwrite | Delete |
|---|---|---|---|---|
| clerkId | Clerk subject | `apps/app/convex/users.ts:39` | never | `users.deleteAccount` (`users.ts:102`) |
| displayName | Clerk name at onboarding | `users.ts:40` | never (stale if renamed at Clerk) | same |
| lanes, defaultLane | Lanes enabled | `users.ts:41-42`, `addLane` `users.ts:62` | lanes append-only | same |
| termsAcceptedAt, termsVersion | One clickwrap record | `users.ts:43-44` | never; no re-accept path exists | same |

#### `avatars` (`schema.ts:132-138`)

Persona to Runway Character mapping. Written only by the CLI `avatars.register`, which
upserts in place (`apps/app/convex/avatars.ts:31-35`). No user data.

#### `practices` (`schema.ts:143-204`)

| Field | Stores | W | Overwrite | Delete |
|---|---|---|---|---|
| userId, name, packId | Owner, title, lane | `practices.ts:182-190` | never | `practices.remove` (`practices.ts:474`), `deleteAccount` (`users.ts:89`) |
| scope | The user's typed or confirmed brief | `practices.ts:187` | **never patched** (only `insert`; confirmed by grep) | same |
| context | Read-stage extraction | `setContext` `practices.ts:598-607` | once only (`claimRead` refuses when present, `practices.ts:252`) | same |
| cast, personaId | Drawn faces, chosen face | `practices.ts:188-189`, `sessions.ts:153`, `ensureCast` `practices.ts:522`, `faceAgain` `practices.ts:577` | yes (`faceAgain`) | same |
| audit {status, claims, gaps, closed, claimedAt, failureReason} | Evidence audit | `claimAudit` `practices.ts:741-748`, `setAuditOutcome` `practices.ts:802-818` | **yes, replaced every run** | same |
| blueprint | Interview prep plus sealed plan | `blueprints.ts:57-63, 89-95, 105-118, 293-299` | **yes** | same |
| continuity {lastSessionSummary, actionItems, updatedAt} | Cross-session memory | `recordContinuity` `practices.ts:985-991`, `setActionItemStatus` `practices.ts:1012-1026` | **yes; settled items truncated at 30** (`practices.ts:33, 981-984`) | same |
| sessionCount, lastSessionAt, lastVerdict, lastQuote, lastVerdictSessionAt | Rollups | `sessions.ts:96-99, 588-595` | yes (derived) | same |
| pinned, archivedAt, status, readClaimedAt | UI and claim state | various | yes | same |

#### `sessions` (`schema.ts:208-292`)

| Field | Stores | W | Overwrite | Delete |
|---|---|---|---|---|
| practiceId, userId, persona{...} | Persona snapshot at insert | `sessions.ts:77-93` | never | `practices.remove` `practices.ts:465`, `deleteAccount` `users.ts:96` |
| transcript[] | Embedded turns (§D) | `addTranscriptEntry` `sessions.ts:254` | append, but the whole array is rewritten per patch; capped at 240 | same |
| liveNotes[] | Orchestrator notes | `sessions.ts:528-530` | append | same |
| currentTopic | Topic chip | `sessions.ts:538` | yes | same |
| signOff, signOffDismissedAt | Sign-off stamp | `sessions.ts:429, 436, 448` | yes, can be cleared | same |
| lastOrchestratedAt, lastSignOffCheckAt, debriefClaimedAt | Throttles | `sessions.ts:383, 405, 565` | yes | same |
| connectMs | Connect latency | `sessions.ts:346` | once | same |
| micCheck | Pre-room noise and voice dB | `sessions.ts:89` | once | same |
| roomStartedAt, roomMs | Room clock | `sessions.ts:88, 345` | once | same |
| roomClientId | Latest tab | `usage.ts:101` | yes | same |
| runwaySessionId | Latest Runway realtime id | `sessions.ts:356-361` | **yes, every connect** | same |
| status, endedAt, endedReason | Conclusion | `sessions.ts:316-320, 578-582` | once | same |
| debrief | Parsed debrief | `setDebrief` `sessions.ts:572-598` | never (patch-if-absent, `sessions.ts:577`) | same |
| closeDeliveredAt | Retired | nothing (`schema.ts:246-248`) | n/a | same |

#### `usageEvents` (`schema.ts:301-310`)

One row per paid call: userId, practiceId?, sessionId?, kind, model, inputTokens,
outputTokens, costUsd. Written by `usage.record` (`usage.ts:23-39`) and
`claimAvatarConnect` (`usage.ts:102-108`). Never overwritten. **Never deleted by any code
path**, and there is no `by_user` index.

#### `materials` (`schema.ts:316-331`)

| Field | Stores | W | Overwrite | Delete |
|---|---|---|---|---|
| practiceId, name, fileType, size | Upload metadata | `practices.ts:59-66` | never | `practices.remove` `practices.ts:470-473`, `deleteAccount` `users.ts:81-88` |
| storageId | The file, while extracting only | `practices.ts:61` | **cleared after extraction** (`materials.ts:68-69`) | blob deleted at extraction |
| text | Extracted text, clamped at 80,000 chars (`apps/app/src/lib/materials.ts:8, 64-66`) | `materials.ts:69` | once | as above |
| status, failureReason | Extraction outcome | `materials.ts:69` | once | as above |

#### `_storage`

Upload blobs. Deleted at extraction (`materials.ts:68`). Orphans (abandoned intake uploads,
autofill-only uploads) are deleted by the hourly sweep once they are 24 hours old
(`apps/app/convex/crons.ts:8`, `materials.ts:76-94`). Blobs carry no owner.

#### Generated, then discarded

| Data | Where it lives briefly | Evidence |
|---|---|---|
| Spoken intake pitch transcript (up to 90s) | React state, passed to `extractScope`, dropped | `TellIt.tsx:10, 30-32`; `new/page.tsx:123-127`; `extractScope` writes nothing but usage (`practices.ts:683-721`) |
| Extracted scope "heard" from voice, before user edits | `ConfirmBrief` state; only the final edited scope is stored | `ConfirmBrief.tsx:41`; `new/page.tsx:132` |
| Deck text extracted for autofill | Returned only as scope; the text is dropped in `scopeFromUpload` | `apps/app/convex/ingest.ts:84-99`. It is re-extracted into `materials.text` **only if** the upload is submitted with the practice (`new/page.tsx:147`) |
| Which fields were AI-inferred vs typed | Client `inferredKeys` | `apps/app/src/lib/autofill.ts:16-30` |
| Raw model output, every call | Parsed, then dropped | `practices.ts:642-661, 905-911`; `blueprints.ts:210-215`; `orchestrator.ts:96-104`; `sessions.ts:497-504, 718-728`; acknowledged at `apps/app/src/lib/debrief.ts:164-167` |
| Items the parsers drop | Silent, except one `console.warn` | ungrounded `heldUp` quotes (`debrief.ts:93-96`); unparseable action items (`debrief.ts:169-174`, warn); claims demoted to gaps (`audit.ts:109-122`); caps (`audit.ts:103, 127`); invalid note types (`orchestrator.ts:107-118`); malformed sign-off output (`sessions.ts:502-504`) |
| Composed Runway personality and startScript | Sent to Runway, never stored | `avatars.ts:181-245` |
| Rendered prompts (all calls) | Never stored | all call sites in §C |
| User turn end time | AssemblyAI `words[].end` parsed, then ignored | `founderTranscription.ts:17-19, 93-96` |
| Interim transcripts and their count | Discarded | `UserSpeechBridge.tsx:22-27, 79`; `usePitchTranscription.ts:48` |
| Avatar isSpeaking edges | React state only | `SessionStatusBridge.tsx:44-53`; `RoomShell.tsx:198` |
| Last-heard-user time | Ref only | `RoomShell.tsx:179` |
| Echo-filtered, capped, and late turns | Dropped server-side, no record | `sessions.ts:232-251` |
| Turns whose write failed | Dropped client-side | `TranscriptBridge.tsx:75`; `UserSpeechBridge.tsx:68` |
| Earlier Runway session ids on reconnect | Overwritten | `sessions.ts:354-360` |
| Model error text | `console.error` only | `practices.ts:920`; `blueprints.ts:226` |

### B. Overwrite and loss points

| Item | Behavior | Citation |
|---|---|---|
| Audit claims, gaps, closed | `setAuditOutcome` replaces them. The previous map survives only *during* a run; a successful re-run destroys it. `closed` holds only the latest re-run's resolutions. | `practices.ts:739-743, 802-818` |
| Blueprint | `setOutcome` replaces all content. A refinement pass discards its own clarifying questions. Refinement inputs (answers, removed themes, redirect note) are kept only on the latest blueprint. | `blueprints.ts:98-118, 293-299` |
| Continuity | The summary is replaced each debrief, and settled items beyond 30 total are deleted. Reopening an item clears `settledAt`. | `practices.ts:981-990, 1020` |
| Extracted claims and gaps | Same as the audit. Gaps have no stable id (array index only, `AuditStage.tsx:224`). | |
| runwaySessionId | Overwritten on each of up to 5 connects. Earlier Runway conversation records lose their only reference. Prod: only 2 of 7 sessions have one at all. | `sessions.ts:278-281, 356-361`; `usage.ts:72` |
| 240-turn cap | Turns beyond 240 are silently refused. No real session has reached it (max 39 prod, 34 dev). | `sessions.ts:49-52, 238` |
| Material files | Deleted when extraction settles; only the clamped text is kept. No material versions; a re-upload is a new row. | `materials.ts:64-69`; `schema.ts:312-315` |
| Material text truncation | Text beyond 80k chars is cut with `[truncated]`. | `apps/app/src/lib/materials.ts:64-66` |
| signOff | Cleared when the conversation continues or the user dismisses it. | `sessions.ts:429, 448` |
| Terms acceptance | Single version, never re-recorded. | `users.ts:37` |

### C. AI call map

No call records latency. No prompt carries a version. Prompts live in git; the founder
prompt module says tests pin its load-bearing lines (`apps/app/src/domains/founder/prompts.ts:11-14`).
Model tiers come from `apps/app/src/lib/openai.ts:10-30`. Prod usage shows `gpt-5-nano` and
`gpt-5-mini` in use (§I).

| Call | Purpose | Tier | Prompt lives | Persisted |
|---|---|---|---|---|
| `practices.analyze` (`practices.ts:609-677`) | Read stage: brief to context fields | fast | `apps/app/src/domains/<lane>/prompts.ts` `analyzeSystem`/`analyzeUser` | parsed `context`; usage (model, tokens). A parse failure throws and reverts to draft (`practices.ts:658, 673`) |
| `practices.extractScope` (`practices.ts:683-721`) | Voice or deck to partial scope | fast | `prompts.ts` `extractScope` + `DECK_EXTRACTION_CAUTION` (`apps/app/src/lib/intake.ts:9`) | usage only, **no practiceId** (`practices.ts:709-715`). Input and output go back to the client |
| `ingest.scopeFromUpload` (`ingest.ts:78-100`) | Deck autofill; calls `extractScope` | fast | same | same; deck text dropped |
| `generateAudit` (`practices.ts:822-923`) | Evidence audit | quality | `pack.prep.prompt` in `apps/app/src/domains/{founder,sales,audit}/prompts.ts` | grounded claims, gaps, and closed; usage. Drops are silent |
| `generateBlueprint` (`blueprints.ts:140-229`) | Interview plan and refine | quality | `apps/app/src/domains/interview/prompts.ts` (`prep.prompt`, `prep.refine`) | parsed blueprint; usage. Parse failure stores a fixed message, raw output lost |
| `orchestrator.decide` (`orchestrator.ts:24-129`) | Live note and topic | fast | `prompts.ts` `orchestrate` | note, topic; usage |
| `sessions.checkSignOff` (`sessions.ts:458-518`) | Sign-off detection | fast | `SIGN_OFF_PROMPT` `apps/app/src/lib/signOff.ts:74` | `signOff` stamp; usage |
| `sessions.generateDebrief` (`sessions.ts:600-761`) | Debrief, verdict, continuity | quality | `prompts.ts` `debrief` + `VERDICT_RESTATE_DIRECTIVE` `apps/app/src/lib/ending.ts:61` | parsed debrief, continuity; usage |
| `avatars.mint` to Runway `POST /v1/realtime_sessions` (`avatars.ts:220-246`) | Panelist session | n/a (`gwm1_avatars`) | `pack.turnTaking` + `apps/app/src/domains/<lane>/briefing.ts` + the Character's stored personality (`docs/cast/personalities/*.md`, pushed by `apps/app/scripts/push-personalities.ts`) + `endingContract` (`apps/app/src/lib/ending.ts`) | latest Runway id only; connect usage ($0.02 flat); `connectMs` |
| `avatars.fetchStoredPersonality` (`avatars.ts:63-85`) | Read the Character personality | n/a | n/a | nothing |
| AssemblyAI streaming (`apps/app/src/lib/founderTranscription.ts:202-232`, token `apps/app/src/app/api/transcribe/token/route.ts`) | User speech to text, browser-direct | Universal-Streaming, `language_codes=en` | n/a | final text plus onset only (§D) |
| `apps/app/scripts/eval-signoff.ts` | Offline sign-off eval | fast | `SIGN_OFF_PROMPT` | stdout only |

Inputs sent: the analyze prompt receives the scope. The audit and blueprint prompts receive
the scope plus up to 60k chars of material text (`practices.ts:34, 859-869`;
`blueprints.ts:33, 122-138`). The debrief receives the scope, the last 60k chars of
transcript, live notes, continuity, and the sealed rubric (`sessions.ts:644-702`). Runway
receives the scope, top gap titles, continuity, the sealed blueprint, and on reconnect a
transcript digest (`avatars.ts:181-190`; `apps/app/src/domains/founder/briefing.ts:40-49`).

### D. Turn data

Per entry (`schema.ts:219-231`):

- `speaker`: client-supplied string. It is read only as a React key
  (`TranscriptPanel.tsx:88`) and duplicates `type`.
- `speakerName`: client-supplied display name, rendered as-is (`TranscriptDialog.tsx:79`).
- `text`: clamped to 4000 chars (`sessions.ts:48, 253`).
- `timestamp`: **client** `Date.now()` at write (`TranscriptBridge.tsx:66`;
  `UserSpeechBridge.tsx:52`). Not server-stamped.
- `spokenAt`: client-measured onset, optional.
  - User turns: audio anchor plus `words[0].start` (`founderTranscription.ts:84, 93-96, 321`).
  - Avatar turns: arrival time of the first *text chunk* since the last commit
    (`avatarTurns.ts:22-26`; `TranscriptBridge.tsx:98`). This is not audio onset.
- `type`: `user` or `panelist`.

Not stored: end time, latency, overlap or barge-in, interim count, word count, server
receive time, and the turn ordinal (arrival order is implicit in the array).

How speech state is tracked:

- **User speech** goes through AssemblyAI VAD. Only finals are written
  (`UserSpeechBridge.tsx:44-58, 75-79`). Interims only feed `onHeard` for the idle rule
  (`RoomShell.tsx:179`).
- **Avatar isSpeaking** comes from LiveKit `participant.isSpeaking` and `isSpeakingChanged`
  (`SessionStatusBridge.tsx:44-53`), held in `RoomShell` state (`RoomShell.tsx:198`). It is
  used to commit avatar lines on its falling edge (`TranscriptBridge.tsx:83-90`) and for
  landing math. It is never persisted.

### E. Disclosure and consent audit

Quoted text is current as of terms version `2026-08-03` (`apps/app/src/lib/legal.ts:4`). One
version string covers both Terms and Privacy (`LegalShell.tsx:16`).

| Topic | Current language |
|---|---|
| Ownership | "You own what you bring: your ideas, uploads, and what you say in sessions." (`terms/page.tsx:37`). Output: "The transcripts, feedback, and reports the service generates for you are yours to keep and use." (`terms/page.tsx:44-45`) |
| License | "You grant us the limited license needed to operate the service: storing your content, processing it with the AI providers listed in the Privacy Policy, and generating your feedback and reports." (`terms/page.tsx:37-40`) |
| Training, research | **Absent.** Contrary language: "Solely to run the service…" (`privacy/page.tsx:38`); "We do not sell your data or use it for advertising." (`privacy/page.tsx:33`) |
| Transfer on change of control | Terms only: "we may assign them in connection with a merger, acquisition, or sale of assets." (`terms/page.tsx:114-115`). Nothing about data or the license surviving |
| Audio and voice | "your audio during a live session is streamed to run the conversation, and our avatar provider may create a recording of the session on its systems." (`privacy/page.tsx:29-30`). In-app: "Entering the room is your consent to your audio being transcribed and the conversation being processed, and possibly recorded, by our avatar provider to run the session." (`PanelSetup.tsx:124-125, 335`). **No notice on the intake voice pitch** (`TellIt.tsx`), although it streams audio to AssemblyAI |
| Processors | Clerk, Convex, OpenAI, Runway, AssemblyAI (`privacy/page.tsx:46-52`). **Vercel absent** |
| Retention | "kept so your history and progress work, until you delete it." Processors "expire under their own retention policies" (`privacy/page.tsx:69-73`, `54-56`). No periods are stated |
| Deletion | "permanently removes your ideas, uploads, transcripts, reports, and profile from our database and file storage." (`privacy/page.tsx:70-71`). Settings: "permanently removes your practices, uploads, session transcripts, and debriefs." (`settings/page.tsx:121-123`) |
| Follow-up contact | **Absent** |
| Changes | Terms: "continued use after a change is acceptance of it. For material changes we will ask you to review and accept again." (`terms/page.tsx:98-100`). No re-accept mechanism exists in code |

Acceptance is a single checkbox for Terms and Privacy combined on `/welcome`
(`welcome/page.tsx:79-105`). The server records `termsAcceptedAt` and
`termsVersion = TERMS_VERSION` on first onboarding only (`users.ts:43-44`), and `/settings`
displays it (`settings/page.tsx:113-115`). No consent state is stored per practice or
per session.

### F. Deletion audit

**Account deletion** (`users.deleteAccount`, `users.ts:70-103`). This is one mutation, one
transaction, with every index read `.collect()`ed.

| Data | Deleted? | Mismatch with the promise |
|---|---|---|
| practices (including audit, blueprint, continuity) | yes, `users.ts:76-90` | none |
| materials and their blobs | yes, `users.ts:81-88` | none for attached files |
| sessions (transcripts, debriefs) | yes, `users.ts:92-96` | none |
| users row | yes, `users.ts:98-102` | none |
| **usageEvents** | **no** | holds userId, practiceId, sessionId, and kind; it survives as per-user activity history. Not "content", but personal data tied to the user id. Dev shows 155 rows referencing deleted practices and 140 referencing deleted sessions |
| Abandoned and autofill-only upload blobs | no; up to 24h until the sweep | conflicts with "removes … uploads … from our … file storage" (`privacy/page.tsx:70-72`) |
| Convex logs (e.g. `debrief.ts:170-173` logs model output) | no | not disclosed |
| Live Runway session | not released | minor |
| Runway, OpenAI, AssemblyAI copies | no vendor deletion call | disclosed as "expire under their own retention policies" |
| Clerk account | no, by design | disclosed (`privacy/page.tsx:73-74`) |

**Practice deletion** (`practices.remove`, `practices.ts:455-476`). Sessions, materials, and
the practice are deleted. usageEvents survive. A live session's Runway session is not
released.

**Scale risk.** A single-transaction cascade will exceed Convex per-mutation read and write
limits once turns, aiCalls, and versions exist. Deletion must become a batched, scheduled
job (§11).

Copy inconsistency: Privacy says "ideas" (`privacy/page.tsx:70`), a pre-rename table name.

### G. Vendor data

| Vendor | What we send | What we keep | Retention or opt-out settings in code |
|---|---|---|---|
| Runway | The composed personality and startScript (the scope, gap titles, sealed blueprint, continuity, transcript digest on reconnect); live user **audio** over LiveKit. The user's camera is not sent: `AvatarProvider` is mounted with `video={false}` (`RoomShell.tsx:904`), and the camera feeds a local self-view only (`UserTile.tsx:33`). *(Corrected 2026-11-03; the original audit said audio and video.)* | latest `runwaySessionId` only (`sessions.ts:281`). The schema comment says it "keys Runway's post-session conversation record (transcript + tool-call history)" (`schema.ts:278-279`). **No code reads that record**, and the repo cannot confirm whether a video or audio recording exists | none. Sessions are DELETEd on end (`avatars.ts:277-291`); whether DELETE removes recordings is unknown |
| AssemblyAI | Raw mic PCM, browser-direct, intake pitch and room (`founderTranscription.ts:210-221`) | final text plus onset | token TTL 60s (`token/route.ts:24`); no retention or opt-out parameter is passed |
| OpenAI | Everything listed in §C | parsed output plus tokens | **no `store`, `metadata`, or ZDR configuration** in any call. Defaults are unverified here |
| Vercel | Hosts Next routes: auth tokens, export PDFs, function logs (`console.warn` in routes) | n/a | not disclosed |
| Convex | Everything | everything | log retention unknown |
| Clerk | name, email | | |

### H. Dead or inconsistent schema

| Item | Finding | Citation |
|---|---|---|
| `sessions.closeDeliveredAt` | Never written or read; 1 dev doc still carries it, 0 prod | `schema.ts:246-248`; comment-only refs `apps/app/src/lib/ending.ts:6, 27` |
| `transcript[].speaker` | Read only as a React key; duplicates `type` | `TranscriptPanel.tsx:88` |
| `transcript[].speakerName` | Client-supplied, derivable from `type` and `persona.name` | `sessions.ts:213-214` |
| `transcript[].timestamp` | Client clock, used as server-side ordering fallback and idle evidence | `sessions.ts:285`; `apps/app/src/lib/transcript.ts:11-12` |
| `materials.size` | Written, never read | `practices.ts:64` |
| `sessions.connectMs`, `sessions.micCheck` | Write-only; stated calibration purpose with no reader | `schema.ts:46-48, 265-268` |
| TERMS_VERSION re-prompt | The comment promises it; no code implements it | `schema.ts:123`; `legal.ts:1-3` |
| `usageEvents` comment "quota enforcement adds by_user" | No by_user index, so deletion cannot find rows | `schema.ts:298-300` |
| CLAUDE.md data notes | Refer to `ideas/simulations/rooms/reports` and "inherit ownership from their simulation"; the actual tables are practices and sessions | `CLAUDE.md` Key Decisions |
| Dev deployment tables | `ideas`, `simulations`, `rooms`, `reports`, `audits` exist (all 0 rows), not in schema | `npx convex data` (dev) |
| Abandoned sessions | No state; "stale" is derived at read time and a silent room never goes stale | `apps/app/src/lib/session.ts:1-6` |

### I. Beta data status

Read-only aggregate counts were taken on 2026-10-20 with `npx convex data` (no field values
printed).

| | Prod | Dev |
|---|---|---|
| users | 8 (all `termsVersion 2026-08-03`) | 2 (same) |
| practices | 9 (7 owners; sales 5, interview 3, audit 1) | 9 (sales 8, audit 1) |
| sessions | 7 (2 with debrief; endedReason user 3, error 3, none 1; 2 with ≥10 user turns; max 39 turns) | 32 (22 debriefs) |
| materials | 4 (all ready, no stored files) | 3 |
| usageEvents | 66 (models gpt-5-nano, gpt-5-mini) | 661 (155 orphaned) |
| sessions with runwaySessionId | 2 of 7 | 31 of 32 |
| date range | 2026-08-18 to 2026-09-03 | 2026-08-04 to 2026-09-24 |

**Training consent: none.** Every record was collected under language that limits use to
running the service (§E).

---

## 3. Gap table

The effort column uses S, M, and L.

### Cross-cutting conventions (apply to every design below)

- **Auth.** Every public function calls `requireIdentity`. Single-doc reads go through
  `ownedOrNull`. New internal-only tables (aiCalls, assessments, monthlySnapshots) have
  **no public query at all**. Admin reads use `requireAdmin` in `apps/app/convex/guard.ts`, built on
  `requireIdentity`: it compares `identity.subject` to the `ADMIN_CLERK_ID` Convex env var
  and fails closed when that var is unset.
- **Ownership.** Every new user-data table carries `userId` (stamped server-side from the
  owning doc or identity) and a `by_user` index. That index is what the deletion cascade
  walks.
- **Large payloads.** A shared `blobRef` validator holds either `{ inline: string }` (≤32 KB)
  or `{ storageId: Id<"_storage">, bytes: number, sha256: string }`. Actions write the blob
  with `ctx.storage.store` before inserting the row. Nothing grows in an unbounded array.
  **Storage-backed blobs are gzip-compressed (decision X):** the storage form gains
  `encoding: "gzip"` and `rawBytes`; `bytes` is the stored size, and `sha256` is taken over
  the uncompressed content. **A stored payload never copies a material's text**; it holds a
  reference to it (§3 item 3).
- **Never trust client timing.** Client-measured times are stored as-is but labeled
  client-measured, clamped to the session window, and paired with a server `receivedAt`.
- **Fail soft on logging.** Like `recordUsage` (`usage.ts:41-60`), a failed log or event
  write never fails the feature.
- **No regex.** New code uses plain string and length checks: `includes`, `startsWith`,
  `split`, and character loops. If a pattern seems genuinely necessary, stop and ask first.
- **The legal flag.** One helper, `isLegalV2(env)` in `apps/app/src/lib/legal.ts`, reads
  `LEGAL_V2_ENABLED === "true"`. Every legal value derives from it: `LEGAL_ENTITY`, the
  contact addresses, the version constants, and which page and clickwrap render. The flag is
  read in two runtimes that don't share an env:
  - **Convex env** governs what onboarding requires and records. The server decides; the
    client never tells it which version applies.
  - **Vercel env** governs which Terms and Privacy render at `/terms` and `/privacy`. Those
    are public, signed-out pages, so they can't ask Convex without breaking the
    every-public-function-has-an-identity-check rule.

  The welcome page learns the flag from an identity-checked Convex query, so it always
  matches what the server will record. Flipping it means setting both envs and redeploying.
  That is item 1 of the checklist.
- **One AI gateway (§10.1).** Only `apps/app/convex/ai/gateway.ts` calls OpenAI, creates a Runway
  session, or mints an AssemblyAI token. It owns timeouts, retries, fallback, model
  selection, logging, cost, and the `authorizeSpend` check.
- **Every operator, admin, cron, and privacy action is logged (§10.3)** to `accessLog`
  through `logAccess`, in the same mutation, with a required `reason`. No content and no
  raw Clerk id.
- **Safety ceilings, not entitlements (decision VI, §10.4).** Every user-triggered paid
  action passes `authorizeSpend`, which enforces the per-user ceilings and the global daily
  cap, read from the Convex env with code defaults. Plan entitlements, once billing exists,
  are checked in the same place, on top of the ceilings.
- **Crons drain (§10.7).** A cron processes a bounded batch and reschedules itself while
  rows remain. No deployed function `collect()`s a whole table. Global counters are sharded.
- **Pre-consent by default.** Until a user has recorded a consent choice, every snapshot
  this work writes says `version: "pre-consent"`, and `trainingEligible` is false. That
  covers everything built before step 0.3b ships.

| # | Item | Status | Effort |
|---|---|---|---|
| 1 | Consent on the record | Missing | M |
| 2 | Retain raw inputs | Partial | S–M |
| 3 | Log every AI call raw | Missing | M |
| 4 | Append-only history | Missing | M |
| 5 | Transcript and turn timing | Partial | L |
| 6 | Hidden internal judgment | Missing | S–M |
| 7 | Real event capture at intake | Partial | S |
| 8 | Outcome loop | Missing | M–L |
| 9 | Feedback signal | Missing | M |
| 10 | Product events | Missing | S–M |
| 11 | Deletion that matches the promise | Partial | M |
| 12 | De-identification (design only) | Missing | design S |
| 13 | Data-asset dashboard | Missing | L |
| 14 | Beta data handling | n/a | S |
| 15 | Housekeeping | n/a | S |
| 16 | Download my data (addendum E) | Missing | M |
| 17 | Data map (addendum D) | Missing | S, then ongoing |
| 18 | Privacy requests runbook (addendum H) | Missing | S |

### 1. Consent on the record (Missing, M)

**What's missing.** Only the single clickwrap record exists (`users.ts:43-44`).

This item is built in two parts. **0.3a** (backend) is built now. **0.3b** (UI) waits on
counsel-approved copy.

**Schema (0.3a).**

- `consentEvents` (append-only): `{ userId, kind: "training" | "outcomeFollowups" |
  "audioRetention", granted: boolean, version: string, source: "onboarding" | "settings" |
  "reconsent" }`.
  - Indexes: `by_user_kind ["userId","kind"]`, ordered by `_creationTime`.
  - Current state is **derived**: the latest event per kind, three `.first()` reads in desc
    order. There is no mutable "current" copy, which keeps one source of truth.
  - `audioRetention` has no UI. Nothing writes `granted: true` until audio exists, so
    reading it always yields false.
  - The research program is deferred. It gets no kind and no schema until it is designed,
    to avoid dead fields.
- `CONSENT_VERSION` constant in `apps/app/src/lib/legal.ts`, separate from `TERMS_VERSION` and a new
  `PRIVACY_VERSION`, so each document re-versions independently. `PRE_CONSENT = "pre-consent"`
  is the version for any record made before the user chose.
- `consentSnapshotValidator`: `{ version, training, outcomeFollowups, audioRetention,
  orgNeverTrain, laneExcluded, practiceExcluded, capturedAt }`.
  - Added as optional `consent` on `practices` and `sessions`.
  - Written at insert only, in `practices.create` and `insertSessionForPersona`
    (`sessions.ts:63`). Never patched.
  - A user with no consent events gets `version: PRE_CONSENT` with every flag false. Records
    created between 0.3a and 0.3b are therefore stamped pre-consent automatically.
- `orgPolicies`: `{ clerkOrgId, neverTrain, setAt }`. Written only by internal CLI. The
  snapshot reads it when the identity carries an org claim. No orgs exist yet, so this
  table plus the snapshot field is the entire build.

**Derived rule.** `trainingEligible(snapshot)` is a pure function in `apps/app/src/lib/consent.ts`:

```
snapshot?.training === true && !snapshot.orgNeverTrain && !snapshot.laneExcluded
  && !snapshot.practiceExcluded
```

A missing snapshot means false. This fails closed by construction.

**Lane exclusion is a pack setting (decision 8).** Every `DomainPack` (`apps/app/src/domains/types.ts`)
gets a required `training: { default: "eligible" | "excluded" }` field. Because it's
required, a new lane cannot ship without choosing. The audit lane sets `"excluded"`, because
audit materials routinely contain a third party's (the auditee's) confidential data that the
user cannot license to us. Any future lane handling third-party confidential or health data
sets it the same way. Founder, sales, and interview set `"eligible"`.

**Per-practice choice.** One optional field, `practices.training?: "include" | "exclude"`,
is written only by `practices.create` and validated against the pack:

- **`"exclude"` (N4, every lane).** "Keep this practice out of training." Restrict-only: it
  can exclude, never include. Sets `practiceExcluded: true` in every snapshot taken for this
  practice and its sessions.
- **`"include"` (answer 3, excluded lanes only).** "Include this practice." It is accepted
  only when the pack default is `"excluded"`, and the server rejects it on any other lane.
  It is the one way an excluded lane's practice can be eligible, and only if the user's own
  training answer is also Yes.
- `laneExcluded` is true when the pack default is `"excluded"` and `training !== "include"`.
- `practiceExcluded` is true when `training === "exclude"`.

Both reach `trainingEligible`. The field is stored in 0.3a, and the intake control ships
with 0.3b behind the flag. The control shows "exclude" on eligible lanes and "include" on
excluded lanes. These per-practice controls sit at intake, not in the two account-level
consent choices, so decision 2 still holds.

**Writes (0.3a).**

- `consent.set` is a public mutation: requireIdentity, kind validated by a union of
  `training | outcomeFollowups` only (audioRetention is not client-settable), version taken
  from the server constant (never from the client), inserts one event.
- `users.completeOnboarding` gains optional args `training?: boolean`,
  `outcomeFollowups?: boolean`, and `ageConfirmed?: boolean`. What it requires depends on
  the server's own flag, never on anything the client says:
  - **Flag on (`isLegalV2()` in the Convex env):** `training` and `ageConfirmed: true` are
    **required**. A missing value is rejected server-side, not only in the UI. It inserts
    the consent events and stamps `ageConfirmedAt`.
  - **Flag off:** onboarding behaves exactly as today. The new args are ignored, no consent
    events are written, and the user's snapshots are `PRE_CONSENT`.

**Withdrawal.** A new event. Future snapshots reflect it, and past snapshots are never
touched. Account deletion overrides all of this (and see §11 for the consent proof).

**UI (0.3b; built now behind `LEGAL_V2_ENABLED`, with draft copy as placeholder).**

With the flag off, `/welcome` is exactly today's form, and the server stamps users
pre-consent. With it on, the form shows everything below, and the server requires the
training choice and the 18+ confirmation.

- `/welcome` (`welcome/page.tsx:79`) shows two choices below the terms checkbox:
  - **Training:** a required yes/no radio pair with **neither preselected**. Submit stays
    disabled until one is chosen. Either answer enters the app, and the app behaves
    identically.
  - **Outcome follow-ups:** an optional toggle, default off.
  - **18+ confirmation (addendum F):** a required checkbox, recorded server-side as
    `users.ageConfirmedAt`. With the flag on, the server refuses onboarding without it.
- `/settings`: a "Your data" panel with the same two choices, plus the version and date of
  the latest choice.
- Intake: the per-practice training control. Eligible lanes show "keep this practice out of
  training"; excluded lanes show "include this practice".
- Re-consent gate: `OnboardingGate` (`apps/app/src/app/providers.tsx`) compares
  `users.termsVersion`, `PRIVACY_VERSION`, and whether the user has a training choice, and
  routes anyone stale to a re-accept screen. The gate is built in 0.11 and is active only
  when the flag is on, because flipping it is the moment existing users accept the new
  documents.

**Migration.** Additive. Rows without a snapshot are excluded by rule. 0.3a's backfill
stamps every existing practice and session with `PRE_CONSENT` (§7).

**Conflict.** The re-consent gate interrupts existing testers once, when the flag flips.

### 2. Retain raw inputs (Partial, S–M)

**What exists.** Material text survives (`materials.ts:69`). `scope` is immutable
(`practices.ts:187`).

**What's missing.** The spoken pitch, the "heard" extraction vs the confirmed scope, autofill
provenance, and consent per input.

**Schema.** `sources`:

```
{
  userId,
  practiceId?: Id<"practices">,
  kind: "spoken" | "deck" | "typed",
  materialId?: Id<"materials">,
  text?: blobRef,
  inferredKeys?: string[],
  capturedAt,
  consentVersion,
  aiCallId?: Id<"aiCalls">,
}
```

- Indexes: `by_practice`, `by_user`, `by_unattached ["practiceId","capturedAt"]`.
- `deck` rows **reference** the material; the text is not copied.
- `typed` rows record provenance only (`inferredKeys`). The text is `practice.scope`, which
  is immutable.
- "Pasted" maps to `typed`: the form cannot distinguish the two.

**Writes.**

- `extractScope` inserts a `spoken` source with `practiceId` unset and server-held text
  (the exact text the model saw), and returns `sourceId`.
- `practices.create` gains `sourceIds?: Id<"sources">[]` and `inferredKeys?`. It verifies
  each source is owned and unattached, patches `practiceId` onto it, and inserts the
  deck rows (one per material) and the typed row.
- An hourly cron (alongside `materials.sweepOrphans`) deletes unattached sources older than
  24h.

`consentVersion` is the user's consent version at capture, or `PRE_CONSENT` when they have
no consent events. Before 0.3a lands, it is always `PRE_CONSENT`.

**Material versions.** Materials are add-only (`practices.ts:217-240`), so each row already
is a version. Add `textSha256` so re-uploads of identical text are detectable.

**Full material text in storage (answer 6).**

- Extraction (`ingest.ts:122-134`) stops clamping what it stores. The full extracted text
  goes to `_storage` as a text blob, and `materials.textStorageId` points at it.
- Only prompt input is clamped. The audit and blueprint builders (`practices.ts:859-869`,
  `blueprints.ts:122-138`) already clamp per material to the prompt budget. Since queries
  cannot read blobs, the clamp moves into the actions, which read each blob themselves.
- **Grounding is unchanged.** `groundAudit` (`apps/app/src/lib/audit.ts:84`) checks citations
  against the same clamped text the model was given, not the full stored text. The full
  text in storage is for retention only. *Possible future decision, not part of this work:*
  ground against the full text, so pages past the prompt clamp become citable.
- `scopeFromUpload` (`ingest.ts:90`) still clamps, because its text goes only into a
  prompt.
- `materials.text` (inline) is retired: write the blob and keep `text` during the switch,
  move readers to the blob, then unset `text` and remove it.
- **Migration.** Existing rows hold only the already-clamped text, and their files were
  deleted at extraction (`materials.ts:68`). The backfill copies `text` into a blob as-is
  and sets `textTruncated: true` when the text ends with `"[truncated]"` (a plain
  `endsWith` check). The full text of those rows cannot be recovered.

**Migration.** No sources backfill: legacy practices simply have no sources.

### 3. Log every AI call raw (Missing, M)

**Schema.** `aiCalls`:

```
{
  userId, practiceId?, sessionId?,
  kind: usageKindValidator,
  provider: "openai" | "runway",
  model, promptVersion, promptHash,
  input: blobRef, rawOutput?: blobRef,     // always storage-backed, gzip (§10.2)
  parsedOk: boolean,
  dropped: { reason: string, item: string }[],
  error?: string,
  latencyMs, usageEventId?,
  attempts: number, fallbackFrom?: string,  // §10.1
  inputBytes: number, outputBytes: number,  // §10.2
  payloadExpiresAt?: number,                // now + 30 days unless training-eligible
  payloadDeletedAt?: number,
}
```

`provider` also takes `"assemblyai"` (token mints) and `kind` gains `"moderation"`
(§10.1, §10.5). Every row is written by the gateway (§10.1). Raw payloads of calls that are
not training-eligible at capture are deleted after 30 days by the draining
`aiCalls.expirePayloads` cron; the metadata row stays until DP/DA (§10.2).

**Material text by reference (decision X).** A prompt that includes a material's text
stores a reference in its place, not a copy:
- The stored `input` is the rendered message list with each material excerpt replaced by
  `{ materialRef: { materialId, sha256, chars } }`: the material, the sha256 of its full
  extracted text, and how many characters the prompt took (prompt-only clamping, §2).
  Everything else in the prompt (instructions, the brief, the material's name and framing,
  answers, transcript excerpts) is stored as rendered.
- Rebuilding the prompt reads the material's text, checks the hash, and applies the same
  clamp. `promptHash` is still the hash of the fully rendered messages, taken at call time,
  so every rebuild can be verified against it.
- Extracted text never changes once written, and the 0.4 move to file storage keeps the
  same text and hash, so a reference stays valid. A material is deleted only with its
  practice (DP, DA), which deletes that practice's aiCalls too, so no reference dangles.
- Audit and blueprint calls carry up to 60k chars of material each. That is the largest
  repeated input, and it is now stored once.
- `inputBytes` is the full rendered size, so the saving is measurable.

- `dropped` is capped at 20 entries, each item clipped to 300 chars.
- `error` is server-only text. Clients never read this table.
- Indexes: `by_user`, `by_practice`, `by_session`, `by_kind_version
  ["kind","promptVersion"]`, `by_payload_expiry ["payloadExpiresAt"]` (§10.2).

**One source of truth.** Tokens and cost stay on `usageEvents`. `aiCalls` references them
through `usageEventId`, and `promptVersion` is added to `usageEvents` as requested. One
helper, `recordAiCall` in `apps/app/convex/usage.ts`, replaces `recordUsage` at every call site and
writes both rows from a single input, so the two can never disagree.

**PROMPT_VERSION.** One constant per prompt module:

- `apps/app/src/domains/<lane>/prompts.ts` (all prompts in the module share one version)
- `apps/app/src/lib/signOff.ts`
- `apps/app/src/lib/intake.ts`
- `apps/app/src/lib/ending.ts`
- `apps/app/src/domains/<lane>/briefing.ts`

The Runway personality version is the git hash of `docs/cast/personalities/<lane>.md`,
recorded by `push-personalities.ts`. That needs an `avatars.personalityVersion` field.

`promptHash` is the sha256 of the rendered messages. Enforcement: each `prompts.test.ts`
pins the hash of each prompt rendered against a fixture. Changing a prompt fails the test
until `PROMPT_VERSION` and the pinned hash are both bumped.

**Parsers report drops.** `parseDebrief`, `groundAudit`, `parseBlueprint`, the orchestrator
note filter, and the sign-off parse each return `dropped[]` alongside their result.
`debrief.ts:169-174` stops logging content.

**Runway.** `avatars.mint` writes an aiCall with the composed personality and startScript
as input and the Runway id as output. This is the record a future replay needs.

**Latency.** `Date.now()` taken around each provider call.

### 4. Append-only history (Missing, M)

**Schema.**

- `auditVersions`: `{ userId, practiceId, status, claims, gaps, closed, materialIds,
  materialSetHash, model, promptVersion, aiCallId }`. Index `by_practice`. Bounded at
  ≤15 claims and ≤10 gaps.
- `blueprintVersions`: the same shape plus refinement inputs.
- `continuitySnapshots`: `{ userId, practiceId, sessionId, continuity }`. Indexes
  `by_practice`, `by_session`.

**Writes.** In the same mutation as the "latest" patch:

- `setAuditOutcome` (`practices.ts:785`)
- `blueprints.setOutcome` (`blueprints.ts:68`)
- `recordContinuity` (`practices.ts:953`)

The practice fields stay as the latest view. User status changes to action items become
`events` (§10) rather than a fourth table.

**Session briefing provenance.** `insertSessionForPersona` stamps `briefedWith:
{ auditVersionId?, blueprintVersionId?, continuitySnapshotId? }`. Without this, a session
cannot be replayed against what it saw.

**Runway ids.** `sessions.runwaySessionIds: { id, at }[]`, bounded at 5 by
`MAX_CONNECTS_PER_SESSION` (`usage.ts:72`). Phases:

1. `setRunwaySessionId` appends and also sets the scalar.
2. Backfill the array from the scalar.
3. Readers (`avatars.ts:169`, `sessions.ts:323`, `api/avatar/session/route.ts:44`,
   `api/avatar/connect/route.ts:84`) read the last element. The DELETE route must accept
   any id in the list, not only the last.
4. Stop writing the scalar, unset it, and remove it from the schema.

**Gap ids.** A gap is identified as `auditVersionId:index`. Versions are immutable, so the
id is stable.

**Migration.** Seed version 1 from each practice's current audit or blueprint, flagged
`backfilled: true`.

### 5. Transcript and turn timing (Partial, L)

**Schema.** `turns`:

```
{
  userId, sessionId,
  seq,                      // server-assigned arrival ordinal
  type, text,
  spokenAt?, endedAt?,      // client-measured
  receivedAt,               // server
  interimCount?,
  wordCount,                // computed server-side at write
  latencyFromPrevTurnMs?, overlapMs?, bargeIn?,   // derived at finalize
  legacy?: true,
}
```

Indexes: `by_session_seq`, `by_user`. `speaker`, `speakerName`, and the client `timestamp`
are dropped; names are derived from `type` and `session.persona`.

**Capture changes.**

- **User turns.** `endedAt = anchor + words[last].end` (`founderTranscription.ts:93`).
  `interimCount` is counted per `turn_order`.
- **Avatar turns.** `spokenAt` becomes the `isSpeaking` rising edge and `endedAt` the
  falling edge. TranscriptBridge already commits on the falling edge
  (`TranscriptBridge.tsx:83-90`). Fall back to chunk arrival when there is no edge.
- **Derived fields.** An internal `finalizeTurns` mutation is scheduled at
  `endedAt + LATE_WRITE_GRACE_MS` (`sessions.ts:56`). It computes latency, overlap, and
  barge-in once, from one pure function in `apps/app/src/lib/turnTiming.ts`, sorted by spoken time.
  It also writes a session rollup `timing: { userTurns, userSpokenMs, avatarSpokenMs,
  bargeIns, medianLatencyMs, fullTiming: boolean }` for the dashboard.

**The cap (answer 2).** The 240-entry cap existed to protect document size
(`sessions.ts:49-52`), and it goes away. It is replaced by a rate-based abuse ceiling,
because the boundary is a public mutation fed by the client:

- At most **2,000 turns per session**, enforced from a `turnCount` rollup on the session.
- About **2 writes per second**, enforced as a sliding check on the last three turns'
  `receivedAt` (`take(3)` desc on `by_session_seq`). Any burst beyond that is refused.

Refused writes return `{ written: false }`, exactly as today.

**Timing (decision 5).** Run this migration now, while prod holds 7 sessions.

**Migration** (dual-write, then backfill, then switch, then retire):

1. `addTranscriptEntry` writes both the array and the table.
2. A batched internal mutation copies embedded transcripts into `turns`, one session per
   step, with `legacy: true`, `receivedAt = timestamp`, and `seq` set to the array index.
3. Switch readers to `turns`: RoomShell and TranscriptPanel via a paginated query;
   TranscriptDialog; `orchestrator.ts:52`; `sessions.ts:285, 467, 625-657`;
   `avatars.ts:189`; `usage.ts:153`; `listByPractice` counts (`sessions.ts:183-185`), which
   need a `userTurnCount` rollup; the echo check (`sessions.ts:243`, `take(4)` desc).
4. Stop writing the array, make `transcript` optional, unset it, remove it.

### 6. Hidden internal judgment (Missing, S–M)

**Schema.** `assessments`:

```
{
  userId, practiceId, sessionId,
  readiness: "not_ready" | "borderline" | "ready" | "strong",
  confidence: number,                                    // 0–1
  itemSeverity: { ref: string, severity: 1|2|3|4 }[],    // capped at 20
  rationale,
  model, promptVersion, aiCallId,
}
```

`ref` points at debrief items (`sessionId:didntHold:i`) and audit gaps (`auditVersionId:i`).
Index `by_session`, `by_user`. No public query exists.

**Design choice.** A **separate** quality-tier call is scheduled after `setDebrief` wins
(`sessions.ts:730`). Adding fields to the debrief prompt would shift the visible output;
a separate call makes "must not change the user debrief" structural rather than a matter
of trust.

The readiness scale is pack-independent, so calibration works across lanes. The existing
`verdict` stays the user-facing categorical tier.

**Cost.** One extra quality call per debriefed session. When 0.7 lands, I will report the
measured per-session cost from its aiCalls and usageEvents rows.

### 7. Real event capture at intake (Partial, S)

**What exists.**

- founder `stage` chips (`apps/app/src/domains/founder/pack.ts:65`)
- interview `interviewType` and `seniority` (`interview/pack.ts:71, 76`)
- sales call type and goal (`sales/variant.ts`)

**What's missing.** No event date anywhere. Counterpart is free text in places (sales
`prospect`, `variant.ts:60, 95`), which can hold a real name.

**Schema.** Optional `event: { date?: string (ISO date), counterpartCategory?: string,
stage?: string, industry?: string }` on practices.

**Industry (answer 10).** An optional industry chip on every lane, drawn from one shared
vocabulary in `apps/app/src/domains/industries.ts`, so coverage can be compared across lanes.
Interview's existing `industryContext` is free text that feeds prompts
(`interview/pack.ts:78-83`) and stays as it is. The chip is the category; the text is the
context.

**Date validation** uses plain string checks: length 10, `-` at positions 4 and 7, and
digits elsewhere, then a `Date` parse round-trip. No regex.

- The vocabularies live in each pack (`pack.eventFields`), not in the schema.
- `practices.create` validates against the pack, the same way scope chips are validated
  (`practices.ts:141-163`).
- To avoid duplication, where a lane already asks (founder `stage`, interview
  `interviewType`), `event.stage` is **derived** from the scope rather than asked twice.

Proposed categories (all open to your edit):

| Lane | Counterpart categories | Stage |
|---|---|---|
| Founder | VC firm, angel, accelerator, corporate VC, other | already in scope |
| Sales | enterprise buyer, mid-market, SMB owner, procurement, partner | first call, discovery, demo, negotiation |
| Interview | hiring manager, recruiter, panel, executive | already in scope |
| Audit | external auditor, regulator, certification body, internal audit | first audit, surveillance, recertification |

**UI.** Two optional fields in TypedForm and ConfirmBrief. The date is a native date input.

**Migration.** None.

### 8. Outcome loop (Missing, M–L)

**Schema.** `outcomes`:

```
{
  userId, practiceId, lane,
  ask: string,              // e.g. "d2", "d30"
  dueAt,
  status: "scheduled" | "asked" | "answered" | "skipped",
  askedAt?, answeredAt?,
  channel?: "in_app" | "email",
  value?: string,           // pack vocabulary
  amount?: number, findingsCount?: number, note?: string,   // note ≤500
  mattered?: string[],      // refs, ≤10
}
```

Indexes: `by_practice`, `by_user`, `by_status_due ["status","dueAt"]`.

**Schedule.** Rows are created at `practices.create`, and re-anchored when an event date is
set. The schedule and answer vocabulary live in each pack (your table). A daily cron reads
`status="scheduled" AND dueAt ≤ now` through the index, `take(100)`, paginated. It checks
the **current** `outcomeFollowups` consent at send time, so a withdrawal stops future asks.
Without consent the row is marked `skipped`.

**Channel (decision 3, answer 4).**

- **In-app, Tier 0 (step 0.12).** A card on Home and the practice page, the next time the
  user visits. The table, the daily cron, and the card ship together. Until 0.3b ships, no
  user has `outcomeFollowups` consent, so every due ask is marked `skipped`. Asks for
  pre-consent practices are not re-opened later.
- **Email, Tier 1 (step 1.1).** Via Resend, only for the 30/90/180-day asks, where the user
  may not return. Sent from a **prestageprep.ai** address on a Prestage-owned Resend
  account, separate from Mayday Media's, with nothing Mayday Media in the sender or links.
  The one-tap answer link carries a signed, single-use, expiring token checked server-side
  (an HMAC secret in the Convex env). Resend becomes a new disclosed processor and receives
  the Clerk email address.

**Real-world grading (addendum C3).** Once the user reports the result, the card lists that
practice's latest debrief "didn't hold" items and its open and done to-dos. For each it asks
"Did this come up / turn out to matter?" with yes, no, and not sure.

- Each answer is a `feedback` row with `outcomeId` set and a tag: yes is
  `real_world_confirmed`, no is `real_world_wrong`, not sure is `real_world_unsure`.
- This is optional and skippable as a whole.
- It is the real-world grading signal, and it feeds the calibration metric (§13).

**Reward.** A `rewardEligible` flag on answered rows now; turn it into a session credit
when billing exists.

**Auth.** `outcomes.answer` validates ownership and the value against the pack vocabulary.
The email route validates the token and never trusts a userId in the URL.

### 9. Feedback signal (Missing, M)

**Schema.** `feedback`:

```
{
  userId, practiceId, sessionId?,
  targetType: "turn" | "claim" | "gap" | "debriefItem" | "actionItem" | "verdict" | "session",
  targetId,
  rating: -1 | 0 | 1,       // 0 only for real-world "not sure"
  tag?: "real_gap" | "not_a_gap" | "fair_question" | "unfair_question" | "agree" | "disagree"
      | "dispute" | "too_easy" | "too_harsh" | "irrelevant" | "great_question"
      | "real_world_confirmed" | "real_world_wrong" | "real_world_unsure",
  note?,                    // ≤500
  outcomeId?: Id<"outcomes">,   // set only on real-world grading rows
  promptVersion,            // server-derived snapshot of the rated output's version
}
```

Append-only; the latest row per target is the current answer. Indexes:
`by_target ["targetType","targetId"]`, `by_practice`, `by_user`.

**Auth.** `feedback.give` parses `targetId`, loads the doc, applies `ownedOrNull`, and
range-checks the index. Rate is limited per user.

**Target ids** (stable because their parents are immutable):

- `auditVersionId:i`
- `sessionId:heldUp:i`, `sessionId:didntHold:i`, `sessionId:verifyItems:i`
- `turnId` (the `turns` doc id, step 0.6)
- `actionItem`: the continuity item id, already stable (`${sessionId}:${i}`,
  `practices.ts:974`)

**UI.** One tap, optional, never blocking:

- `GapCard` (`AuditStage.tsx:34`) and the practice gap list
  (`p/[practiceId]/page.tsx:306`): "real gap?" and "fair question?"
- Debrief items (`s/[sessionId]/page.tsx:342, 370, 397`): agree or disagree.
- The verdict block: a dispute control with an optional note.
- **Session review view (addendum C2).** On the session page, the transcript dialog
  (`TranscriptDialog`, opened at `s/[sessionId]/page.tsx:168`) becomes a review view.
  - Each counterpart turn gets a one-tap **fair** (1) or **off-base** (-1).
  - An optional tag: `too_easy`, `too_harsh`, `irrelevant`, `great_question`.
  - An optional note.
  - It uses `targetType: "turn"`, is optional, and never blocks. User turns aren't
    rateable, since the user is rating the counterpart.

**Conflict.** Today the gap list re-renders the latest audit. Feedback given on an old
version stays attached to that version.

### 10. Product events (Missing, S–M)

**Recommendation.** Own `events` table rather than a hosted tool.

| | Own table | Hosted tool (e.g. PostHog) |
|---|---|---|
| Consent and deletion | Same consent and deletion cascade | Separate deletion API and processor disclosure |
| Data asset | Joins with sessions and outcomes; part of the transferable asset | Lives outside the asset |
| Confidentiality | Nothing new | Session replay would capture confidential decks |
| Tooling | Funnels have to be built (the dashboard) | Free funnels and cohorts |

**Decision IX (2026-11-10):** no third-party product analytics (e.g. Mixpanel or PostHog)
for now. `events` (0.10) and the dashboard (1.2) cover funnels, cohorts, and retention.

**Schema.** `events`: `{ userId, name, props: v.record(v.string(), v.union(v.string(),
v.number(), v.boolean())), at }`. Indexes: `by_user`, `by_name ["name","at"]`.

**Writes.** Emitted server-side inside the mutation that does the thing. A small public
`events.track` mutation covers client-only moments, with a name allowlist and a props
validator.

| Event | Site |
|---|---|
| signup | `users.completeOnboarding` |
| intake_started | `track`, on `/simulation/new` mount |
| intake_completed | `practices.create` |
| session_started {nth} | `insertSessionForPersona`; first and second session are derived from `nth` |
| session_ended {endedReason} | `sessions.end` |
| session_abandoned | new cron that concludes stale live sessions |
| debrief_viewed | `track` |
| material_added | `attachMaterials` |
| action_item_status | `setActionItemStatus` |
| upgrade, churn | later, with billing |

**Conflict.** Abandonment today is derived at read time, and a silent room never goes stale
(`apps/app/src/lib/session.ts:1-6`). Recording `abandoned` requires adding `"abandoned"` to
`endedReasonValidator` (widening, additive) plus a cron.

### 11. Deletion that matches the promise (Partial, M)

**Design.**

As built in step 0.1:

- **The parent goes first, in the request.** The request mutation deletes the parent row
  (the `users` row, or the `practices` row) in the same transaction that records the job.
  - Everything hanging off the parent then reads as missing immediately, through the
    existing ownership checks, with no new "pending deletion" filter on every query.
  - The users row is deleted only after its terms acceptance is copied into
    `consentProofs`.
- **`deletionJobs`** tracks each cascade: `{ kind: "account" | "practice", userId?,
  practiceId?, subjectHash?, status: "running" | "clerk" | "done" | "clerk_failed",
  deleted, completedAt? }`.
  - `userId` is held only until `done`: while `running`, `clerk`, `clerk_failed`, or
    `failed`. At `done` it is replaced by `subjectHash`, an HMAC-SHA-256 keyed by
    `CONSENT_PROOF_SALT`, filled in at that moment if the salt arrived after the request.
  - `deletion:status` hashes the Clerk id it is given, so it still finds a done job.
- **`deletion.step`** is an internal mutation that deletes one bounded batch per call and
  re-schedules itself.
  - For an account: each practice in turn (row first, then its children), then the
    user-keyed leftovers (sessions, usage rows with no practice).
  - For a practice: its children.
- **The registry** is `apps/app/convex/deletionRegistry.ts`, pure data: `PRACTICE_TABLES` (deleted
  by `by_practice`) and `USER_TABLES` (deleted by `by_user`). `apps/app/convex/deletion.ts` must
  implement a reader for every listed table; the mapped type makes a missing one a compile
  error.
  - A test (`apps/app/src/lib/deletionRegistry.test.ts`) reads the real schema and fails if any
    table with a `userId` or `practiceId` field is in neither list nor in the explicit,
    reasoned exemption list. A future table cannot be forgotten.
- **Per-row cleanup.** Material blobs are released. Every session with a Runway id gets a
  best-effort Runway `DELETE` (it ends a live session and may remove Runway's record; §5
  Q4). Later steps extend this to `runwaySessionIds`.
- **Clerk user deletion (default).** This is the **final** step of an account cascade,
  after all Convex data is gone: an internal action calls Clerk's Backend API
  (`DELETE /v1/users/{id}`) with `CLERK_SECRET_KEY` from the Convex env.
  - A 404 counts as done.
  - Any other failure, including a missing key, is logged with `console.error`, and the
    job is marked `clerk_failed` with the reason in `error`, so `deletion:status` shows it.
    The reason is the HTTP status plus Clerk's error code and short message; Clerk's
    `long_message` and `meta` are not kept. It keeps the userId so the CLI can retry
    (`deletion:retryClerk`), which clears the error; `done` clears it too.
  - The client signs out as soon as the request is accepted, to
    `/sign-in?deleted=1`, which shows "Your account and data have been deleted."
  - Re-onboarding is refused while an account job for that Clerk id is still running.
- **Stalled jobs.** Convex doesn't retry a scheduled mutation that throws, so a step can
  stall. Every step records `progressAt` and its scheduler id (`stepId`).
  - An hourly cron (`deletion.resumeStalled`) finds `running` jobs with no progress for
    over an hour, through the `by_status_progress` index, 50 per run, and resumes them.
    This is the same path as `deletion:resume`.
  - After 3 automatic resumes, the job is marked `failed`, carrying the error from the
    stalled step's scheduler record, and `deletion:status` shows it.
  - Batches are sized for worst-case documents (sessions: 8 per step, about 1 MB each at
    the transcript clamp) so the read limit can't stall a job in the first place.
- **Operator entries (CLI only).** `deletion:requestForUser` runs the same request as the
  Settings button. `deletion:status` reports progress, the job id, and any error, found by
  Clerk id. `deletion:resume` re-kicks a stalled job, or a failed one once its cause is
  fixed. `deletion:retryClerk` retries the Clerk step.
- **Known risk, accepted (2026-11-04).** `CLERK_SECRET_KEY` now lives in the Convex env as
  well as Vercel's, and it is Clerk's full Backend API key. That widens where an admin key
  is written down. No scoped Clerk key is known to fit, and routing the call through Next
  would only add a second shared secret instead. Mitigations: the key is read in one
  internal action (`deletion.deleteClerkUser`), never logged, and rotated along with the
  Vercel copy.
- **Open finding (2026-12-29, dev verification): the Clerk waitlist entry survives
  deletion.** Deleting the Clerk user (`DELETE /v1/users/{id}`) leaves that person's Clerk
  waitlist entry in place, and the entry holds their email address. Seen on Clerk
  Development: after a Settings deletion finished (`done`, Clerk user 404, Resend contact
  gone), the address's entry was still listed, status `completed`. That contradicts both
  privacy pages ("Your sign-in account at Clerk is deleted too, once the rest of your data
  is gone", `apps/app/src/app/privacy/page.tsx` and `apps/site/app/privacy/page.tsx`).
  Every user who joined through the waitlist ends up with a `completed` entry, so this
  affects every such account. **Go-live row 32 blocks the prod deploy on it.**
  - **Planned fix.** The Clerk step looks up the person's waitlist entries by address and
    deletes them, then deletes the Clerk user:
    - The address comes from the Clerk user lookup (`GET /v1/users/{id}`), which then runs
      on every path, not only operator requests. It covers every address on the user, not
      just the primary, and is never stored or logged. The Settings path can't pass the
      address along instead: scheduled-function arguments are stored, and the deletion
      tests assert no address appears in them.
    - Entries are found with `GET /v1/waitlist_entries?query=<address>`, which is a
      search, so only entries whose `email_address` equals the address (ignoring case)
      are deleted, with `DELETE /v1/waitlist_entries/{id}`.
    - A failed lookup or delete is a Clerk failure like the others: `clerk_failed` with
      the reason, before the user is deleted, so `deletion:retryClerk` redoes the whole
      step. A 404 on the entry counts as done.
  - **Test first, before building.** Clerk documents `DELETE /v1/waitlist_entries/{id}`
    as deleting a *pending* entry. Try it once on Clerk Development against a `completed`
    entry. The entry left by the 2026-12-29 verification is a ready test case; keep it
    until this test runs. If it is refused, also try an entry in `invited` and `rejected`
    status, so the fallbacks below are chosen on facts.
  - **Fallbacks if Clerk refuses deleting a completed entry:**
    1. Ask Clerk support (add to §5) whether a completed entry can be deleted through
       another endpoint or on request, and whether deleting the user is meant to remove
       it.
    2. Delete the entry before it completes. When inviting, remove the pending waitlist
       entry and send a regular Clerk invitation (`POST /v1/invitations`) instead, so a
       completed entry never exists. Check first that the accepted invitation record
       doesn't keep the address the same way.
    3. Make removal a runbook step: the operator asks Clerk support to delete the entry for
       each account deletion (`docs/privacy-requests.md`). Slow and manual; only as a
       stopgap.
    4. Last resort, counsel's call: change both privacy pages to say Clerk keeps the
       waitlist record, and for how long (DRAFT FOR COUNSEL).
- **Stop logging content to Convex:** `apps/app/src/lib/debrief.ts:169-174` logs a count only.

**Aggregates.** Keep only `monthlySnapshots` (§13). They contain no userIds, no practiceIds,
and no text, and they survive deletion. Snapshot cost totals *before* deleting
usageEvents so historical cost reports stay correct.

**Consent proof after deletion (answer 7; default, pending counsel).**

- At the deletion request, before the users row goes, the terms acceptance is copied to a
  `consentProofs` row: `{ subjectHash, kind: "terms", granted, version, at }`. From 0.3a,
  every `consentEvents` row is copied the same way before the cascade deletes it.
  - If `CONSENT_PROOF_SALT` is unset, the proof is skipped with a logged error and the
    deletion still proceeds. Deletion is the promise; the proof is not.
  - `subjectHash` is HMAC-SHA-256 of the Clerk userId, keyed by `CONSENT_PROOF_SALT`
    (Convex env, server-only; `apps/app/src/lib/subjectHash.ts`). This standard construction was
    chosen before any proof existed, because it can never change afterward. It is shared by
    consentProofs, deletionJobs, and privacyRequests.
  - No content, no userId, no practice or session ids.
- If a former user later disputes what they agreed to, the same hash can be recomputed from
  their Clerk id to prove the version and timestamp.
- The table has no public query and no index at all. Nothing reads it yet, and the
  `by_subject` index arrives with the proof-lookup query whenever that is built. It is the
  one record that outlives deletion.
- Both options go to counsel (D8a and D8b in §4). If counsel picks full deletion, drop the
  table and the copy step.

**Draft privacy wording (DRAFT FOR COUNSEL):**

> When you delete your account, we delete every practice, upload, spoken or typed input,
> transcript, debrief, rating, outcome answer, and record of your activity from our
> database and file storage within [7] days, and then delete your sign-in account, so you
> are signed out and would need to sign up again to return. Uploads you started but never submitted are
> removed within 24 hours. We keep only monthly totals that cannot identify you (for
> example, "412 sessions in March") [and, under D8a, a coded record of which consent
> version you accepted and when]. Copies held by our processors are deleted under their
> retention terms, described below.

### 12. De-identification (design only)

**Design.** De-identification happens at export, never at capture. A future internal action
builds an export from `trainingEligible` sessions only:

1. Structural drops: `practice.name`, the pack `subjectField`, free-text counterpart fields
   (sales `prospect`), emails, and URLs. userId becomes a per-export salted hash, with the
   salt rotated per licensee so datasets cannot be linked.
2. Text redaction across scope, materials, turns, and debrief quotes. Person, org, email,
   phone, money, and specific dates become typed placeholders. **No regex (decision 7).**
   - First, a deterministic token pass with plain string checks. Text is split on
     whitespace, and each token is tested:
     - **Email:** contains `@`, with a `.` after it.
     - **URL:** starts with `http://`, `https://`, or `www.`.
     - **Money:** starts with a currency symbol, or a number is followed by a currency or
       magnitude word.
     - **Phone:** a run of ≥7 digits when separators are removed, checked by a character
       loop.
     - **Known names:** case-insensitive `includes` against the practice's own
       subject-field and `prospect` values, which name the entity being discussed.
   - Then a model pass for people and organizations the token pass can't know. It is
     recorded as an aiCall.
   - If a case seems to need a pattern, stop and ask before adding one.
3. Numeric bucketing for amounts (outcome amounts become ranges).
4. A k-anonymity check over lane, industry, stage, and counterpartCategory. Rare
   combinations are suppressed.
5. Human review of a sample before any transfer.

**Kept:** lane, persona snapshot, consent version, assessment, feedback, outcomes, and turn
timing.

**Source and consent per material.** The `sources` row that references each material
already carries both. No duplicate field is added to `materials`.

### 13. Data-asset dashboard (Missing, L)

**Route.** `apps/app/src/app/(app)/admin/page.tsx`. The middleware is defense in depth only; the
real gate is `requireAdmin` on every `admin.*` Convex function. That gate compares the
caller to the `ADMIN_CLERK_ID` Convex env var and refuses everyone when the var is unset
(answer 5).

**Snapshot job.** A monthly cron (`crons.monthly`) runs `admin.computeMonth`, an internal
action. It pages through the month's sessions, practices, feedback, outcomes, assessments,
events, and usageEvents using `by_creation_time` **range** queries, with pagination as in
`usage.ts:120-159`. It then inserts a `monthlySnapshots` row: `{ month: "2026-11",
metrics, computedAt, codeVersion }`, unique by month and insert-only.

Range reads are indexed and bounded by one month's volume; no whole-table scan. If volume
outgrows a monthly page-through, switch to `@convex-dev/aggregate` counters.

**Metrics** (all from the tables above):

- Graded episodes: debrief present, `timing.userTurns ≥ 10`, and ≥1 feedback row on the
  session.
- Training-consent coverage, with audio reported separately.
- Outcome linkage by lane: `outcomes.by_status_due` against practices past their event date.
- Calibration: assessment readiness vs outcome value; per-item `itemSeverity` vs real-world
  grading (`real_world_confirmed` / `real_world_wrong` rows linked by `outcomeId`); plus the
  dispute rate and the share of turns rated off-base.
- Longitudinal depth: sessions per practice, and the share revised between sessions (a
  `material_added` event between two sessions).
- Coverage by lane, persona, stage, and industry.
- Spoken hours with `timing.fullTiming`, plus consented-audio hours (0 until audio exists).
- Exclusivity: the `assetFlags` table `{ key, value, note, setAt }`, written by CLI only.
- Retention and time to second session, from `session_started`.
- Feedback rating by `promptVersion`.
- AI cost per session, from usageEvents.
- Storage per active user (decision X): file storage summed from the `_storage` system
  table (metadata only, one row per file, paged in the monthly job), and database storage
  from Convex's usage figures, each divided by monthly active users. Whether Convex exposes
  database size to a function or an API is a §5 question; if it doesn't, the dashboard
  links to the Convex usage page instead.

**UI.** The current month computed live, past months read from snapshots. Load the
`dataviz` skill at build time.

### 14. Beta data handling

**Recommendation: do both, in this order.**

1. **Mark all pre-consent records as permanently excluded.** A backfill stamps `consent:
   { version: "pre-consent", training: false, ... }` on every existing practice and
   session, so dashboards count them explicitly. The rule "no snapshot means excluded"
   already holds without it.
2. **Re-consent prompt for existing testers.** This is needed anyway because the terms
   change. It ships with the 0.11 republish. Testers make the same two choices as new
   users, including the required training yes/no. Their choices apply **only to practices
   and sessions created afterward**.

Everything captured between now and the 0.3b launch is also pre-consent (decision 4). The
snapshot rule stamps it automatically, so no separate backfill is needed for that window.

Do **not** offer retroactive inclusion in Tier 0. With 2 debriefed prod sessions, the
upside is negligible and the FTC risk is real. If you want it later, it should be a
separate, explicit, unchecked opt-in that counsel has reviewed.

### 15. Housekeeping

- Remove `closeDeliveredAt`: first unset it on the one dev doc with an internal mutation,
  then drop it from the schema.
- Remove `transcript.speaker` and `speakerName` with the §5 migration.
- Remove `materials.size`, or read it for the coverage metrics. Open question; this plan
  leans toward removing it.
- Keep `connectMs` and `micCheck`; give them their first reader in the dashboard.
- Add `usageEvents.by_user` and cascade usageEvents in both deletes.
- Fix Privacy copy: "ideas" becomes "practices"; add Vercel; add the content-logging note,
  or stop logging content (recommended).
- Implement the re-accept gate that the `schema.ts:123` comment promises.
- Update CLAUDE.md's stale table names.
- Delete the five empty legacy tables on dev from the dashboard.
- **Later: keep `users.displayName` in sync with Clerk.** It is copied from the token's
  `name` claim only when the users row is created (`apps/app/convex/users.ts`), so a name added or
  changed in Clerk afterwards never appears; email-code accounts created without a name
  stay unnamed. Sync it on sign-in. The trigger is sign-up starting to collect a name, or
  any screen beyond the home greeting showing it.

### 16. Download my data (Missing, M)

**Today** the only exports are two PDFs: one session debrief, or one practice report
(`apps/app/src/app/api/export/route.ts:33-119`). There is no account-wide export.

**Schema.** `dataExports`: `{ userId, status: "queued" | "building" | "ready" | "failed" |
"expired", storageId?, bytes?, completedAt?, expiresAt? }`. Index `by_user`. It is in the
deletion registry.

**Writes and reads.**

- `exports.request` is a public mutation (requireIdentity). It refuses while one of the
  user's exports is queued or building, or when one was produced in the last 24 hours. It
  inserts a `queued` row and schedules `exports.build`.
- `exports.build` is an internal action. It pages through every user-data table by its
  `by_user` index, reads blob text (materials, sources), assembles one JSON document, stores
  it in `_storage`, and marks the row `ready` with `expiresAt` set to now plus 7 days.
- `exports.latest` is a public query (requireIdentity). It returns the caller's newest row,
  plus `ctx.storage.getUrl` only when the row is ready and unexpired.
- A daily cron deletes expired export blobs and marks their rows `expired`.

**Contents.** Account and profile, consent history, practices (scope, context, audit and its
versions, the blueprint and its versions **including the sealed fields** `questionPlan`,
`rubric`, `verifyTopics`, and `candidateHooks` (N5), continuity snapshots), material text,
sources, session transcripts (turns), debriefs, feedback, outcomes, and events. usageEvents
are included as an activity log of **kind and time only, with no cost or token figures**
(N6).

**Excluded:** `assessments` and `aiCalls`, the internal-only tables. The exclusion is a
counsel question (§4).

**Format.** JSON, one file, with no new dependency. **UI:** a "Download my data" panel in
`/settings`. **Auth:** owner-only end to end; the storage URL is minted only for the
caller's own ready row.

**Operator path.** `exports.requestForUser` is an internal, CLI-only entry for the privacy
runbook (§18). It runs the same build.

### 17. Data map (Missing, S then ongoing)

`docs/data-map.md` has one table of every piece of personal data collected: data item,
source (user, automatic, or third party), table and field, purpose, retention, processors
with access, training eligibility, and deletion path. It starts as the current state. An
apps/app/CLAUDE.md rule requires any change that adds or alters collected data, a field, or a vendor
to update it in the same step.

### 18. Privacy requests runbook (Missing, S)

`docs/privacy-requests.md` covers requests to privacy@prestageprep.ai:

1. Verify account ownership.
2. Prefer self-service: Settings has "Download my data" and "Delete account".
3. Otherwise run the same paths through the CLI entries (`exports.requestForUser`,
   `deletion.requestForUser`).
4. Confirm completion to the requester.
5. Log the request and its completion dates.

The log is a `privacyRequests` table: `{ kind, subjectHash, receivedAt, verifiedAt?,
completedAt?, channel }`.
- It holds no content and no raw userId; `subjectHash` uses the same salted hash as
  `consentProofs`, so it outlives a deletion request.
- It is written only by internal CLI mutations and has no public query.
- It ships in 0.13.

---

## 4. Disclosure gap list

Everything in this section is **DRAFT FOR COUNSEL** and is not final legal language.

**Operator (decisions 1, B).** Every draft names **Prestage Inc.**, a Delaware C corp
separate from Mayday Media LLC, as operator and data controller. Contacts are
**privacy@prestageprep.ai** (privacy and data requests) and **support@prestageprep.ai**
(everything else).

Today the live pages name Mayday Media LLC (`apps/app/src/lib/legal.ts:6`) with a mediabymayday.com
address. In step 0.11:
- `LEGAL_ENTITY` and the contacts derive from `isLegalV2()`.
- The new pages render this section's drafts as placeholder copy.
- The live pages stay byte-for-byte unchanged until the flag flips.

**Legal page hygiene (addendum G), built in 0.11:**
- **"Last updated."** A visible date at the top of both pages, from each document's own
  version constant. Today `LegalShell` shows only "Version {TERMS_VERSION}"
  (`LegalShell.tsx:16`), shared by both pages.
- **Archive.** Every published version stays viewable at `/terms/<version>` and
  `/privacy/<version>`, rendered from one file per version under
  `apps/app/src/app/terms/versions/` and `apps/app/src/app/privacy/versions/`.
  - Two archive entries for the current documents: the original `2026-08-03` text, and the
    `2026-11-03` correction to the Privacy page's Clerk sentence (decision I), each
    preserved as published.
  - The archive routes fall under the existing public prefix check
    (`apps/app/src/lib/routes.ts:6-9`).
- **Links.** Terms and Privacy are linked from the footer, the onboarding clickwrap
  (already, `welcome/page.tsx:89, 97`), and Settings (already, `settings/page.tsx:106, 110`).
  There is no app-wide footer today; the only footer-like links are on sign-in
  (`sign-in/[[...sign-in]]/page.tsx:84-90`). 0.11 adds the two links to the bottom of the
  app rail (`apps/app/src/components/layout/AppRail.tsx`) and to the flow shell, so every signed-in
  page carries them.

**Retroactive-change warning.** Items marked ⚠ change the terms for existing users. FTC
staff guidance (Feb 2024) warns that quietly changing terms or privacy policies to permit
AI training on data already collected can be unfair or deceptive.

**Versioning recommendation.**

- Split the version into `TERMS_VERSION`, `PRIVACY_VERSION`, and `CONSENT_VERSION`.
- On a material change, block entry until the user affirmatively re-accepts. "Continued
  use" alone is not acceptance (`terms/page.tsx:98`).
- Never treat data from before the change as covered by it.
- Keep every published version of each document in git and serve archived versions at
  `/terms/<version>`.

| # | Topic | Current | Needed |
|---|---|---|---|
| D1 ⚠ | Training consent, separate from the operating license | "the limited license needed to operate the service" (`terms:37-39`); "Solely to run the service" (`privacy:38`) | A separate opt-in license, distinct from operation |
| D2 ⚠ | Licensing and assignment to a successor | "we may assign them in connection with a merger, acquisition, or sale of assets" (`terms:114-115`) | Data and consents travel with the business, bound by the same promises |
| D3 | De-identification | absent | What "de-identified" means |
| D4 | Outcome follow-up contact | absent | Contact permission and opt-out |
| D5 | Audio and voice (draft only; audio is not being built) | "your audio … is streamed … our avatar provider may create a recording" (`privacy:29-30`); `PanelSetup.tsx:124-125` | Separate biometric-grade opt-in |
| D6 | Processor list | Clerk, Convex, OpenAI, Runway, AssemblyAI (`privacy:46-52`) | Add Vercel; Resend (if §8); purposes |
| D7 | Retention periods | "until you delete it" (`privacy:69`) | Concrete periods |
| D8 | Complete deletion | "permanently removes your ideas, uploads…" (`privacy:70-71`) | Wording from §11 |
| D9 | Plain "what we collect and who can see it" | absent | In-product explainer |
| D10 | Intake voice notice | absent (`TellIt.tsx`) | Notice before recording |
| D11 ⚠ | Operator and controller | "Prestage is operated by {LEGAL_ENTITY}, the data controller" (`privacy/page.tsx:11`), with `LEGAL_ENTITY = "Mayday Media LLC"` (`legal.ts:6`); contact `development@mediabymayday.com` | Prestage Inc. as operator and controller; a prestageprep.ai contact; a lawful basis for moving existing beta data to the new entity |

**D1 (DRAFT FOR COUNSEL).**

> **Improving Prestage (your choice).** When you join, we ask whether Prestage Inc. may use
> your sessions to improve Prestage. Prestage works exactly the same whichever you choose.
> If you answer **Yes**, you grant Prestage Inc. a non-exclusive, worldwide, royalty-free,
> perpetual license to use de-identified copies of your session text (your brief, uploaded
> documents' text, transcripts, debriefs, your ratings, and outcome answers) to develop,
> train, evaluate, and improve Prestage's models and evaluations, and to license or
> transfer that de-identified data to partners and to any successor. This license covers
> only content created while your answer is Yes. You can change your answer in Settings at
> any time. Changing it to No stops future use; it does not recall de-identified data
> already incorporated into a model or dataset. Some practice types, such as audits, are
> excluded unless you include that practice yourself.

**D2 (DRAFT FOR COUNSEL).**

> If Prestage Inc. is involved in a merger, acquisition, financing, reorganization, or
> sale of all or part of its assets, your account data and the permissions you have given
> us, including any "Improving Prestage" license, may transfer to the successor. The
> successor must honor this policy and your choices for data collected under it. We will
> notify you before your data becomes subject to a different policy.

**D3 (DRAFT FOR COUNSEL).**

> "De-identified" means we remove or replace names, company names, email addresses, phone
> numbers, web addresses, and specific financial figures, replace your account identifier
> with a random code, and suppress rare combinations of details that could single you out.
> We prohibit recipients from attempting to re-identify anyone.

**D4 (DRAFT FOR COUNSEL).**

> **Follow-ups (optional).** If you allow it, we may ask, in the app or by email, how your
> real interview, pitch, sales meeting, or audit went, at set intervals (for example, 2 and
> 30 days after the date you gave us). Answering is always optional. You can turn this off
> in Settings or from any follow-up email.

**D5 (DRAFT FOR COUNSEL; audio is not being built).**

> **Audio retention (optional, off by default).** Without this setting, we do not keep
> recordings of your voice; audio is streamed only to transcribe and run the session. If
> you turn it on, we keep recordings of your voice from sessions for [purpose] for up to
> [period]. Recordings may be considered biometric information under laws such as the
> Illinois Biometric Information Privacy Act. We will not create voiceprints or use your
> voice to identify you, will not sell recordings, and will delete them [within period] or
> when you turn this off or delete your account. Your written consent is required before
> any recording is kept.

Counsel should confirm separate written-release requirements (BIPA, Texas CUBI,
Washington).

**D6 (DRAFT FOR COUNSEL).** Processors and what each receives:

> - **Vercel**: hosts the website and server routes (request data, logs)
> - **Clerk**: sign-in (name, email)
> - **Convex**: database, file storage, server logs (all content)
> - **OpenAI**: analysis of briefs, materials, transcripts
> - **Runway**: live avatar (your microphone audio, the session briefing, possible session
>   records; your camera is not sent)
> - **AssemblyAI**: speech-to-text (microphone audio)
> - **Sentry**: error reports (technical error details and a coded account identifier; no
>   session content) [§10.9, decision V; Sentry is turned on only when these pages go live]
> - **Resend**: follow-up email from prestageprep.ai (email address, if follow-ups are on;
>   added when email follow-ups launch)

**D7 (DRAFT FOR COUNSEL).**

> We keep your content until you delete it or your account. [COUNSEL QUESTION: whether to
> delete accounts after a period of inactivity, and if so, how long and with what notice.
> Not implemented; this sentence stays out until decided.] Uploaded files are deleted once
> their text is read (usually within minutes); files never submitted are deleted within 24
> hours. Server logs are kept for [N] days. When our AI providers process your content, we
> keep the full request and response for 30 days to fix problems, then delete it; we keep
> only a record that the request happened (time, type, size, and cost). If you answered Yes
> to "Improving Prestage" for a practice, we keep its full requests and responses with that
> practice, until you delete it. [§10.2]

Answer 8: inactive-account auto-deletion is **not implemented**. It is only a bracketed
counsel question.

**D8a (DRAFT FOR COUNSEL; default, keep a consent proof).**

> When you delete your account, we delete everything listed above, and then your sign-in
> account with our authentication provider. We keep one record that cannot identify you on
> its own: a coded identifier, derived from your account ID, and the
> version and date of each privacy choice you made. We keep it only so we can show which
> terms applied if a question arises later. It contains none of your content.

**D8b (DRAFT FOR COUNSEL; alternative, delete everything).**

> When you delete your account, we delete everything listed above, then your sign-in
> account with our authentication provider, including the record of the privacy choices you
> made. We keep only monthly totals that cannot identify you.

**D9 (DRAFT FOR COUNSEL).** In-product explainer for the Settings page and the intake
footer:

> **What we collect, and who can see it.**
>
> - **You** see everything in your account.
> - **Nobody else using Prestage** can see any of it.
> - **Our team** can access it only to fix a problem you report or to keep the service
>   safe, and access is logged.
> - **Our AI providers** process it to run your session and may keep it briefly under
>   their terms; they are not permitted to train on it [confirm per vendor].
> - **Your materials and sessions are never used to improve Prestage unless you answered
>   Yes to "Improving Prestage,"** and even then only de-identified copies.
> - **Some practice types, such as audits, are excluded unless you include them.**
> - **Delete anything, anytime.** Deleting is permanent.

The bracketed claims depend on the vendor answers in §5 and on whether staff access is
actually logged (it is not today). Do not ship them until both are true. §10.3: the
`accessLog` (step 0.1b) makes the claim true for every action through our functions; the
Convex and Clerk dashboards are outside it, so the claim also needs the staff-access policy
and the dashboard answers in §5.

**D10 (DRAFT FOR COUNSEL).**

> Your voice is streamed to our speech-to-text provider to transcribe this pitch. We keep
> the text, not the audio.

**D11 (DRAFT FOR COUNSEL).**

> Prestage is operated by Prestage Inc., a Delaware corporation, the data controller for
> the personal data described here. Privacy and data requests: privacy@prestageprep.ai.
> Everything else: support@prestageprep.ai.

**D12, Acceptable use (DRAFT FOR COUNSEL).**

> You may not: copy, scrape, or harvest any part of the service or its content; access it
> with bots or other automated means; reverse engineer, decompile, or attempt to extract
> its models, prompts, or source; use it to build or train a competing product; share your
> account or let anyone else use it; or use the counterparts to rehearse, script, or carry
> out fraud, deception, or impersonation of a real person or organization. We may suspend
> or terminate accounts that violate these rules.

**D13, AI disclaimer (DRAFT FOR COUNSEL).**

> Debriefs, verdicts, and everything a counterpart says are AI-generated practice feedback.
> They are not legal, financial, investment, hiring, medical, or compliance advice, and
> they can be wrong. Practicing with Prestage does not guarantee any outcome in a real
> interview, pitch, sale, or audit.

**D14, Limitation of liability (DRAFT FOR COUNSEL).**

> To the maximum extent permitted by law, Prestage Inc.'s total liability for all claims
> arising from the service is limited to the greater of the fees you paid us in the twelve
> months before the claim arose or $[100].

**D15, Governing law and venue (DRAFT FOR COUNSEL).**

> These terms are governed by the laws of the State of [Delaware / Florida], without regard
> to conflict-of-laws rules, and any dispute will be brought exclusively in the state or
> federal courts located in [Delaware / Florida].

**D16, Eligibility (DRAFT FOR COUNSEL).**

> You must be at least 18 years old to use Prestage. By creating an account, you confirm
> that you are.

At onboarding, an "I am 18 or older" checkbox joins the clickwrap, behind the flag with
0.3b. Today the age rule appears only in the Terms text (`terms/page.tsx:31`).

**D17, Billing placeholder (DRAFT FOR COUNSEL; inactive until billing exists).**

> Paid plans are processed by Stripe, which collects and stores your payment card details.
> Prestage Inc. does not store your full card number. When you purchase a plan, you will be
> asked to accept the terms in effect at that time.

When billing exists, checkout re-records clickwrap acceptance (terms version and time) as a
`consentEvents`-style acceptance row.

**Other items for counsel:**

- **Export scope.** "Download my data" (§16) excludes the internal-only tables `assessments`
  (the hidden readiness judgment) and `aiCalls` (raw model I/O). Access laws may treat the
  assessment as an inference about the user that must be disclosed. CCPA's definition of
  personal information includes inferences drawn to create a profile. Does the export have
  to include it?

- **Entity transfer.** Existing beta users accepted terms naming Mayday Media LLC. Does
  moving their accounts and data to Prestage Inc. rely on the assignment clause
  (`terms/page.tsx:113-115`), or does it need notice or re-acceptance? The 0.11 re-consent
  gate can carry that notice.

- Whether licensing de-identified data to partners is a "sale" or "sharing" under CCPA or
  CPRA, which would require an opt-out mechanism.
- GDPR lawful basis if any EU users are admitted.
- Whether the audit-lane confidentiality default should be a contractual prohibition
  rather than a default.

---

## 5. Vendor questions

**Runway**

1. Does a GWM-1 realtime session produce a stored video or audio recording, a transcript,
   or a "conversation record"? Where does it live, and is it reachable by realtime session
   id via the API?
2. Who owns those recordings and records? Does Runway claim any license to them, or to the
   personality and startScript we send?
3. Does Runway train or improve models on session audio, video, transcripts, or the
   briefing text? Is there an opt-out or an enterprise no-train term?
4. What is the retention window? Does `DELETE /v1/realtime_sessions/{id}` delete the stored
   record, or only end the session? Can we request deletion per user?
5. Can recordings be exported in bulk, and in what format (separate user and avatar audio
   tracks, with timestamps)?
6. Can we get per-utterance timing (avatar audio onset and offset) from the data channel or
   the post-session record?
7. Sub-processors, data location, and whether a DPA is available.

**AssemblyAI (Universal-Streaming v3)**

1. Is streamed audio or its transcript stored after the session? For how long?
2. Is customer data used for model training by default? How do we opt out at the account
   level, and is there a per-request parameter?
3. Is a zero-retention or no-train option available on our plan, and is a DPA available?
4. Are word-level `end` timings reliable enough for per-turn end time and overlap
   measurement?
5. Data location and sub-processors.

**OpenAI**

1. Confirm that API data (Chat Completions, no `store` parameter set) is not used for
   training, and the abuse-monitoring retention window.
2. Is Zero Data Retention available for our org? What does it require?
3. With `store` unset on Chat Completions, is anything retained beyond abuse monitoring?
4. DPA and data residency options.
5. Whether our planned de-identification model pass falls under the same terms.

**Convex, Vercel, Clerk** (lighter)

1. Log retention windows. Can logs be purged per user?
2. Backup retention, and whether deleted documents persist in backups and for how long.
3. DPAs.

**Capacity and plan questions (§10.8, §10.9)**

- **Runway (go-live blocker, decision XI).** Prestage is applying to the Runway Builders
  Program for Tier 5 access, and will contact Runway enterprise sales if that is not enough.
  The answers set `RUNWAY_MAX_CONCURRENT` and decide whether 0.2d is built.
  1. How many concurrent realtime sessions each usage tier allows, Tier 5 in particular.
  2. How moving up a tier works: automatic by spend, by application, or by contract, and
     how long it takes.
  3. What each tier costs: per-minute and per-session rates, and any minimum commitment.
  4. Whether the Builders Program's Tier 5 access carries the same realtime concurrency as
     a paid Tier 5, and for how long.
  5. Beyond Tier 5: what an enterprise agreement offers in concurrency, price, and SLA.
- **Runway, also:** the session-create rate limit; maximum session duration; whether
  `queued` is a real FIFO queue with an expected wait; regional capacity; incident status
  page or webhook; when an abandoned session releases its slot; what moderation Runway
  applies to the briefing and the live conversation.
- **AssemblyAI (decision XII).** Known: model-training opt-out and retention controls
  require a paid plan, so the go-live account is paid and Prestage-owned (§9). Confirm the
  shortest retention setting on that plan, and that the opt-out covers streamed audio and
  its transcripts, not only uploaded files.
- **AssemblyAI, also:** concurrent Universal-Streaming sessions per account; new sessions
  per minute; token-mint rate limits; maximum stream duration; the close code or status when a
  limit is hit.
- **OpenAI:** our usage tier's tokens and requests per minute per model, and how to raise
  them.
- **Convex:** our plan's concurrent-action limit; whether exception reporting (Sentry),
  log streams, and streaming export are on our plan; whether team-member dashboard data
  access is audit-logged; file and database storage rates; whether database and file
  storage size can be read by a function or an API (the 1.2 storage metric).
- **Sentry (decision V):** the Developer plan's event retention and data region; what
  Convex's built-in Sentry integration sends (it runs outside our scrubber), and that it
  sends no function arguments.
- **Clerk:** whether staff dashboard access to user records is audit-logged; the exact
  names of the bot-protection, disposable-email, and subaddress settings; captcha support in
  custom sign-up flows.

---

## 6. Implementation sequence

Each step ships independently, and each step that adds a table registers it in the
deletion cascade (0.1) and updates `docs/data-map.md` in the same change. Steps run in the
order listed, one at a time, each staged and reviewed before the next.

**Nothing waits (addendum A).** Every step is built now. What depends on incorporation,
counsel, a vendor answer, or billing is behind `LEGAL_V2_ENABLED` or a tracked placeholder
(§9).

### Tier 0: before public launch

| Order | Step | Contents | Items | Size | Depends on |
|---|---|---|---|---|---|
| 1 | 0.0 | Docs: plan updated for the addendum, `docs/data-map.md`, `docs/privacy-requests.md`, CLAUDE.md data-map rule | 17, 18 | S | — |
| 2 | 0.1 | Deletion framework: `by_user` and `by_practice` on usageEvents, `deletionJobs` and the batched cascade, registry and coverage test, `consentProofs` (terms acceptance), Clerk user deletion as the final step, `deletion.requestForUser` and `deletion.status` (CLI), Runway release; stop content logging; `closeDeliveredAt` unset migration (field removal follows in 0.2); dev orphan sweep; CLAUDE.md stale table names | 11, 15 | M | — |
| 2a | 0.1b | **§10.3** `accessLog` and `logAccess`; the 0.1 operator commands gain `operator` and `reason`; `deletion:status` becomes a mutation; `resumeStalled` logs; retire `purgeStoredFiles` and `backfillRollups`. **Decision VII:** the room's busy copy stops claiming a queue position ("You're next") and shows an honest "busy, try again shortly" state | 10.3, 10.7, 10.8 | S | 0.1 |
| 2b | 0.1c | **§10.8, found in testing.** The avatar connect route logs one outcome line per attempt: the outcome, the number of Runway status checks, and each status seen, with `queued` counted apart; no ids, no content. A connect the browser aborts stops polling and releases its Runway session at once, and doesn't start the room clock; one aborted before the mint creates no session. The route reads its body before anything else awaits, because Next (16.2 through 16.4) drops the request's error listeners after the middleware, and a disconnect before the body is read throws an uncaught `Error: aborted`. (The name is reused: the earlier 0.1c is now 0.11b.) | 10.8 | S | 0.1b |
| 3 | 0.2 | **Amended by §10.1–10.2.** AI gateway (`apps/app/convex/ai/gateway.ts`: timeouts, retries, fallback, `AI_MODELS` config, cost, `authorizeSpend` stub); `aiCalls` plus `recordAiCall` with 30-day payload expiry and the draining `expirePayloads` cron; payloads gzip-compressed in file storage, with material text by reference (decision X); AssemblyAI token mint moves into a Convex action, only for a live owned room (decision VIII); `moderation` kind; PROMPT_VERSION constants and hash-pinned tests; parsers return `dropped[]`; Runway briefing logged; remove `closeDeliveredAt` | 3, 10.1, 10.2 | M–L | 0.1b |
| 3a | 0.2b | **§10.6** Evaluation harness (`apps/app/scripts/eval/`), one suite per prompt module, committed result files, unit test gating each `PROMPT_VERSION` and model chain on a passing result | 10.6 | M | 0.2 |
| 3b | 0.2c | **§10.4** `@convex-dev/rate-limiter` per-user safety ceilings (decision VI: 1 live room, 60 room-minutes a day, 20 practices a day, Convex env with code defaults); one live room per user; transcription tokens only for a live owned session; upload count and size caps; sharded daily spend counter, `DAILY_SPEND_CAP_USD` ($50), and the degradation order; `authorizeSpend` made real; Clerk restrictions checklist | 10.4 | M | 0.2 |
| 3c | 0.2d | **Conditional (decision VII): built only if Runway's answer leaves concurrency short of expected peak rooms.** §10.8 room admission: sharded live-slot counter against `RUNWAY_MAX_CONCURRENT`, `roomQueue` with live position, honest capacity copy (replaces "You're next"), transcription started before the avatar. Also carries §10.8 items 5 and 6 (a capacity check in `avatars.mint` before Runway is called; no silent retry on `queued`), under the same condition: built before launch only if the concurrency limit stays low | 10.8 | M | 0.2c |
| 4 | 0.3a | Consent backend: `consentEvents`, snapshots, `PRE_CONSENT`, `orgPolicies`, pack `training` setting, `practices.trainingOptIn`, `trainingEligible`, `isLegalV2` and split versions, `ageConfirmedAt`, pre-consent backfill | 1, 14 | M | 0.1 |
| 5 | 0.3b | Consent UI behind the flag: training yes/no (neither preselected), follow-ups toggle, 18+ checkbox, `/settings` "Your data", excluded-lane opt-in at intake. Draft copy as placeholder | 1 | S–M | 0.3a |
| 6 | 0.11 | New Terms and Privacy behind the flag (D1–D17 as placeholder copy), `LEGAL_ENTITY` and contacts from config, "Last updated", version archive, legal links in the rail and flow shell, re-consent gate (flag-gated) | 11, 15 | M | 0.3a |
| 6a | 0.11b | **§10.9, decision V (was 0.1c).** Sentry in Next and Convex on the Developer plan, content capture off; inert until the DSN is set at the flag flip (§9 row 25); hourly `ops.health` reporting failed deletion jobs, with the other §10.9 conditions added by the steps that create them; Sentry moves from Planned to the processor key in the data map | 10.9 | S–M | 0.11 |
| 7 | 0.4 | `sources`, orphan sweep; full material text to storage with prompt-only clamping, plus backfill | 2 | M | 0.2, 0.3a |
| 8 | 0.5 | `auditVersions`, `blueprintVersions`, `continuitySnapshots`, `briefedWith`, `runwaySessionIds` phases 1–2 | 4 | M | 0.2 |
| 9 | 0.6 | `turns` table: dual-write, capture timing, **prod backfill now**, reader switch, finalize, retire array; 2,000/session and ~2/sec ceiling | 5 | L | 0.1 |
| 10 | 0.7 | `assessments` (separate hidden call); **report per-session cost** | 6 | S–M | 0.2, 0.5 |
| 11 | 0.8 | `event` fields at intake (date, counterpart category, stage, industry chip on every lane) | 7 | S | — |
| 12 | 0.9 | `feedback` table; gap cards, debrief items, verdict dispute; session review view (turn ratings) | 9 | M | 0.5, 0.6 |
| 13 | 0.10 | `events` table, emit sites, abandoned-session cron | 10 | S–M | 0.1 |
| 14 | 0.12 | `outcomes`, daily cron, in-app card, real-world grading per didn't-hold item and to-do. Inert until consent can be given (flag) | 8, 9 | M | 0.3a, 0.8, 0.9 |
| 15 | 0.13 | Download my data (`dataExports`, build job **in sections, one file per table, zipped (§10.7)**, Settings panel, expiry cron, `exports.requestForUser`); `privacyRequests` log | 16, 18 | M | 0.1, and every table above |
| 16 | 0.14 | **§10.5** Trust and safety minimum: moderation of briefs, uploads, and (once per session) user speech through the gateway; Clerk ban as suspension; `enforcement:*` operator commands; enforcement rows in `accessLog` | 10.5 | M | 0.1b, 0.2, 0.11 |

0.13 comes after every data table so the export covers them all; 0.14 adds no user-data
table. **0.11b follows 0.11** because Sentry is a new processor: it starts only when the
pages that disclose it (D6) go live. Until then, failed deletion jobs are found with
`deletion:status`, as today. **§10 folds into existing steps:** 0.6 also makes `getLive` return only room fields
and `listByPractice` read only rollups; 0.12's outcome cron drains by rescheduling.

0.13 comes last so the export covers every table. Each later table addition extends the
export in the same step, as it does the deletion registry.

### Tier 1: first 90 days

| Step | Contents | Items | Size |
|---|---|---|---|
| 1.1 | Outcome email via Resend from prestageprep.ai (a Prestage-owned account), with signed answer links | 8 | M |
| 1.2 | `requireAdmin`, `/admin`, monthly snapshot job, `assetFlags`; calibration includes real-world grading | 13 | L |

### Tier 2: deferred (design so nothing blocks)

- **Research program.** Deferred (answer 9). It gets a consent kind and UI only once its
  scope and reward are designed.
- **Audio.** The `audioRetention` consent kind exists from 0.3a, with no UI. A future
  `sessionAudio { sessionId, userId, track, storageId, durationMs }` table is pre-named in
  the deletion registry design. Nothing is built now.
- **Replay and environment API.** Needs persona snapshot (exists), `briefedWith` (0.5), the
  Runway briefing in aiCalls (0.2), material text plus sources (0.4), turns with timing
  (0.6), and feedback plus outcomes. A replay runs a different model against stored inputs
  and scores against feedback and outcomes.
- **De-identified export.** §12.
- **Panelist A/B.** Add `sessions.variantKey` at insert. `promptVersion` on aiCalls
  already separates arms.
- **Billing.** The D17 placeholder; clickwrap re-recorded at checkout. Per-tier
  entitlements are designed here and checked in `authorizeSpend`, on top of the §10.4
  safety ceilings (decision VI).

---

## 7. Migration and backfill plan

All changes are additive. Each backfill is an `internalMutation` that processes ≤100 docs
per call and re-schedules itself with a cursor, so no single transaction is unbounded. Each
is run by CLI (`npx convex run …`) on dev, verified, then run on prod. Prod volume is tiny,
so each finishes in one or two batches.

| Step | Backfill | Verification |
|---|---|---|
| 0.1 | Unset `closeDeliveredAt` (1 dev doc), then drop the field. Existing orphan usageEvents on dev (155) are deleted by a one-off sweep of rows whose practice or session is gone | `npx convex data` count of orphans is 0; schema deploys clean |
| 0.3a | Stamp `consent: PRE_CONSENT` on every practice and session without a snapshot. **No consentEvents are fabricated**: existing users get none, so the re-consent gate at 0.11 catches them | every practice and session has `consent.version` |
| 0.4 | Copy each material's inline `text` into a storage blob, setting `textTruncated` when it ends with `"[truncated]"`; then switch readers and unset `text` | every material has `textStorageId`; none has `text` |
| 0.5 | Seed `auditVersions` and `blueprintVersions` from the current fields (`backfilled: true`); copy `runwaySessionId` into `runwaySessionIds` | counts match practices with audit or blueprint; sessions with the scalar have the array |
| 0.6 | Copy embedded transcripts to `turns` (`legacy: true`, `seq` = index, `receivedAt` = timestamp), on dev and **prod now** (decision 5). Then switch readers, then clear the arrays | per-session turn count equals array length before clearing; spot-check order by `bySpokenTime` |
| 0.10 | Optional: synthesize `signup` and `session_started` events from `users._creationTime` and `sessions._creationTime`, flagged `backfilled` | |
| Timing | Legacy turns get no `endedAt`, so `timing.fullTiming = false` and they are excluded from spoken-hours-with-timing | |

---

## 8. Open questions: answers and what remains

### Answered (2026-11-03)

| # | Question | Answer |
|---|---|---|
| 1 | Counsel | You're arranging it. Build everything except the 0.3b copy and the 0.11 republish meanwhile |
| 2 | Abuse ceiling | Rate-based: 2,000 turns per session and about 2 writes per second (§5) |
| 3 | Audit lane | Excluded by default, with a per-practice opt-in, through the pack `training` setting (§1) |
| 4 | Outcome email | Resend, Tier 1, from prestageprep.ai, on a Prestage account separate from Mayday Media's (§8) |
| 5 | Admin identity | `ADMIN_CLERK_ID` env var; fails closed when unset (§13) |
| 6 | Material truncation | Full extracted text goes to file storage; only prompt input is clamped (§2) |
| 7 | Consent history after deletion | Both options drafted (D8a, D8b). The default keeps a hashed-id proof: version and timestamp, no content (§11) |
| 8 | Inactive-account retention | A bracketed counsel question only; not implemented (D7) |
| 9 | Research program | Deferred, with no UI and no schema |
| 10 | Industry coverage | An optional industry chip on every lane in 0.8 (§7) |
| 11 | Legacy sessions without timing | Acceptable |
| 12 | usageEvents vs aiCalls | Separate tables, linked. Revisit after billing exists |

### Still open

- **N1. Entity transfer.** Is moving existing beta users' data from Mayday Media LLC to
  Prestage Inc. covered by the current assignment clause, or does it need notice? This is a
  counsel question; see §4, "Other items for counsel."
- ~~N2. Contact address.~~ Answered by addendum B: privacy@prestageprep.ai and
  support@prestageprep.ai.
- **N3. Industry vocabulary.** The shared chip list for 0.8 needs your approval. I'll
  propose one in that step.
- ~~N4.~~ Answered: a per-practice "keep this practice out of training" override on every
  lane, restrict-only, stored in 0.3a and shown at intake with 0.3b (§1).
- ~~N5.~~ Answered: the export includes the sealed blueprint fields (§16).
- ~~N6.~~ Answered: the export includes usage events as kind and time only, with no cost
  (§16).
- **N7. Clerk waitlist entry after deletion (open finding, 2026-12-29).** Deleting the
  Clerk user leaves the waitlist entry and its email address in Clerk. The fix, the test
  it waits on, and the fallbacks are in §11; go-live row 32 blocks the prod deploy on it.
- **Possible future decision (not in this work):** ground audit citations against the full
  stored material text instead of the clamped prompt text (§2).

---

## 9. Go-live checklist

Every flag, placeholder, and unset value this work leaves behind, with what unlocks it.
Going live is working this list top to bottom. Steps add rows as they land, with the
locations filled in.

| # | What | Where it lives | Unlocked by |
|---|---|---|---|
| 1 | `LEGAL_V2_ENABLED` flag: new Terms and Privacy, new clickwrap (training yes/no, follow-ups, 18+), re-consent gate | Convex env **and** Vercel env, both set to `true`, then redeploy; read via `isLegalV2()` in `apps/app/src/lib/legal.ts` (0.3a) | incorporation **and** counsel sign-off |
| 2 | Operator name and contacts (Prestage Inc., privacy@ and support@prestageprep.ai) | `apps/app/src/lib/legal.ts`, derived from the flag (0.11) | incorporation |
| 3 | Mailboxes privacy@, support@, and development@prestageprep.ai actually receiving mail | DNS and mail provider (outside the repo) | Prestage domain mail setup |
| 4 | Terms and Privacy copy (D1–D17) as placeholder text | `apps/app/src/app/terms/versions/`, `apps/app/src/app/privacy/versions/` (0.11) | counsel |
| 5 | Consent UI copy (training, follow-ups, 18+, excluded-lane opt-in, intake voice notice D10) | 0.3b components; one copy module | counsel |
| 6 | Governing law and venue `[Delaware / Florida]` | D15 in the new Terms | counsel |
| 7 | Liability floor `$[100]` | D14 in the new Terms | counsel |
| 8 | Deletion window `[7] days`, log retention `[N] days` | D7, D8 | counsel + vendor answers (§5) |
| 9 | D8a vs D8b (consent proof kept or not) | `consentProofs` table and the cascade's copy step (0.1); privacy copy | counsel |
| 10 | Inactive-account deletion | D7 bracket only; **not implemented** | counsel |
| 11 | Explainer claims in brackets ("not permitted to train" per vendor; "access is logged") | D9 | vendor answers; staff access logging built |
| 12 | Export scope: whether `assessments` and `aiCalls` must be included | §16 | counsel |
| 13 | Entity transfer notice for existing beta users | re-consent gate copy | counsel (N1) |
| 14 | `CONSENT_PROOF_SALT` set (a long random string, different per deployment, never rotated once proofs exist) | Convex env, dev and prod (0.1) | nothing; set before deploying 0.1 |
| 14a | `CLERK_SECRET_KEY` set: the dev instance key on dev, the prod instance key on prod | Convex env (0.1), read by `deletion.deleteClerkUser` | nothing; set before deploying 0.1 |
| 15 | `ADMIN_CLERK_ID` set | Convex env (1.2) | nothing; set before 1.2 |
| 16 | Resend account and the prestageprep.ai sending domain verified | Resend (Prestage-owned), Convex env key (1.1) | Prestage Resend account |
| 17 | Billing clauses (D17) and checkout clickwrap | new Terms; future checkout | billing |
| 18 | Vendor DPAs and no-train confirmations | §5 | vendor answers |
| 19 | **Runway concurrency tier** raised to expected peak rooms; `RUNWAY_MAX_CONCURRENT` set to it if 0.2d is built | Runway plan; Convex env (0.2d) | Runway Builders Program (Tier 5) application, then enterprise sales if needed; answers in §5; **go-live blocker** (decision XI). If the limit stays low, §10.8 items 5 and 6 are built with 0.2d before launch |
| 20 | Safety ceilings (decision VI): `DAILY_SPEND_CAP_USD` 50, 1 live room per user, 60 room-minutes per user per day, 20 practices per user per day. The remaining buckets (intake extractions per hour, uploads per day and max size, transcription tokens per room) are proposed in 0.2c | Convex env, with the same values as code defaults in `apps/app/src/lib/limits.ts` (0.2c) | nothing; starting values decided 2026-11-10, adjusted in the Convex env |
| 21 | Clerk restrictions on: bot sign-up protection, block disposable emails, block subaddresses, verified email; the captcha element in any custom sign-up form | Clerk dashboard; sign-up form | public sign-up opening; **launch blocker** |
| 22 | `AI_MODELS` model chains, each with a passing evaluation result | Convex env (0.2, 0.2b) | evaluation results |
| 23 | OpenAI usage tier sufficient for peak tokens per minute | OpenAI org settings | vendor answer (§5) |
| 24 | AssemblyAI concurrency confirmed for peak rooms | AssemblyAI account | vendor answer (§5) |
| 25 | Sentry project on the free Developer plan, opened under development@prestageprep.ai, with replay off, bodies off, and PII scrubbing on; the DSN set in Vercel and Convex **at the flag flip (row 1), never before**; alert rules routed | Vercel env, Convex dashboard integration (0.11b) | 0.11 pages live (D6 discloses Sentry); Convex plan supports exception reporting |
| 26 | Convex dashboard and deploy-key access limited to named people; staff-access policy written | Convex team settings; internal policy (0.1b) | nothing |
| 27 | `accessLog` retention period | §10.3 | counsel |
| 28 | Moderation thresholds and the self-harm resources copy | `apps/app/src/lib/moderation.ts` (0.14) | counsel |
| 29 | AssemblyAI on a paid, Prestage-owned account (development@prestageprep.ai): model-training opt-out on, shortest retention set, and `ASSEMBLYAI_API_KEY` swapped to that account's key (Convex env from 0.2; Vercel env before it) | AssemblyAI account; Convex env | paid AssemblyAI plan (decision XII) |
| 30 | Vendor account ownership: Runway, AssemblyAI, Convex, Clerk, Vercel, Resend, and OpenAI move from Mayday addresses to development@prestageprep.ai, and Sentry is opened there. Any API key that changes in a move is updated in the Convex and Vercel envs | each vendor's account settings; Convex and Vercel envs | the development@ mailbox (row 3) (decision XIII) |
| 31 | A separate Runway organization for development, with its own API key and concurrency, so dev testing never takes prod's slot. Today dev and prod share one key and one slot (§10.8, found in testing). Done during row 30's Runway move: prod's organization moves to development@prestageprep.ai, the dev organization is opened beside it, and `RUNWAYML_API_SECRET` is set per deployment (Convex dev and `.env.local` get the dev key; Convex prod and Vercel prod keep the prod key). The dev avatars are re-registered in the dev organization (`avatars:register`) | Runway accounts; Convex dev and prod env, Vercel env, `.env.local` | row 30's Runway move |
| 32 | **Clerk waitlist entry removed by account deletion** (open finding, §11 and N7). Today deleting the Clerk user leaves the waitlist entry, with the email address, contradicting both privacy pages. Fixed and verified on dev (the entry gone after a Settings and an operator deletion), or a §11 fallback chosen and its copy approved | `apps/app/convex/deletion.ts` (the Clerk step); Clerk Development for the test; privacy pages if fallback 4 | the §11 test of deleting a completed entry; **prod deploy blocker** for this branch |

---

## 10. Consumer-scale review (2026-11-10, reviewed; decisions IV–XIII)

**The bar.** Prestage is a consumer AI application. It must be built now so that it can scale
to millions of users with the efficiency, reliability, security, and cost discipline of a
top-tier AI product. There is no B2B or org-tenancy work; `orgPolicies` (§1) stays the
inert stub it already is.

**How to read this section.**
- Each finding carries a confidence score: the chance that the proposed change makes
  Prestage more secure, more reliable, or cheaper. Nothing below 80% is listed.
- **Now** means foundational and costly to retrofit, so it is placed in the Tier 0 sequence
  (§6). **Later** means it can wait for a measured trigger, which is named.
- **Launch blocker** marks what must exist before invite-only access opens to the public.

**The cost picture behind every recommendation** (`apps/app/src/lib/usage.ts:22-30`):
- A full 5-minute room costs Runway about **$1.02**: $0.20 per minute plus $0.02 per
  connect. With all 5 connects allowed per session (`usage.ts:72`), it is up to $1.10.
- AssemblyAI is $0.0025 per streamed minute.
- OpenAI calls are token-priced and small next to the room. 0.7 reports the measured
  per-session figure.
- **So the room is the unit of cost, and every spend control centers on room minutes.**
  Confidence 95%.

### 10.1 AI gateway (Now; folded into 0.2)

**Today.**
- Seven OpenAI call sites each build their own client and call
  `chat.completions.create` directly:
  - `orchestrator.ts:68`
  - `blueprints.ts:195`
  - `practices.ts:612, 684, 868`
  - `sessions.ts:476, 672`
- None of them sets a timeout or a retry policy. The OpenAI SDK defaults to a **10-minute
  timeout with 2 retries**, so one hung call can hold an action until Convex's own 10-minute
  limit kills it.
- Model choice is two env vars, and `resolveModel` (`apps/app/src/lib/openai.ts:10-14`) is the only
  shared piece.
- Runway session creation is in `avatars.mint` (`avatars.ts:220`). The READY poll, consume,
  and cancel calls are in `/api/avatar/connect`.
- The AssemblyAI token is minted in `/api/transcribe/token` with no limit and no metering
  (§10.4).

**Proposal.** One Convex module, `apps/app/convex/ai/gateway.ts`, is the only code that calls OpenAI,
creates a Runway session, or mints an AssemblyAI token. Each call goes through
`callModel(ctx, { kind, userId, practiceId?, sessionId?, consent, messages, schema? })`, or
its Runway and AssemblyAI siblings. That one call owns all of the following:

| Concern | Design |
|---|---|
| Timeouts | Per `kind`, from one table in `apps/app/src/lib/ai/policy.ts`:<br>- live calls (`orchestrate`, `sign_off`): about 8 s<br>- fast background calls (`analyze`, `extract_scope`): about 30 s<br>- quality calls (`audit`, `blueprint`, `debrief`, `assessment`): about 120 s<br>The SDK's own retries are turned off (`maxRetries: 0`), so the gateway's policy is the only one. |
| Retries | Exponential backoff with full jitter, only on 408, 409, 429, 5xx, and network errors. A `Retry-After` header is honored when present. Live calls get **0 retries**: a stale live note is worthless, and the next turn tries again. Background calls get 2. |
| Fallback | A per-kind model chain from config, e.g. `quality: ["gpt-5-mini", "gpt-4o-mini"]`. On a retryable failure that exhausts its retries, or on a timeout, the next model is tried once. Every fallback is recorded on the aiCall (`fallbackFrom`) and reported (§10.9). **A second provider is Later**: it adds a processor and needs the prompts re-evaluated (§10.6). The trigger is a sustained OpenAI outage, or an availability target that OpenAI alone can't meet. |
| Model by config | One Convex env var, `AI_MODELS`, a JSON map of kind to model chain. It is parsed with zod at call time and **falls back to the code defaults** when missing or invalid, so a bad edit degrades rather than breaks. A Convex env change applies without a code deploy. It replaces `OPENAI_MODEL_FAST` and `OPENAI_MODEL_QUALITY`; those two stay readable during the switch, then are removed. Reasoning-effort settings stay in `modelSettings`. |
| Logging | Every call writes one `aiCalls` row through `recordAiCall` (§3), including failed and fallen-back calls. Logging fails soft, like `recordUsage` (`usage.ts:41-60`). |
| Cost | The cost is computed in the gateway from the response's token usage and `OPENAI_RATES`, and stored on the linked `usageEvents` row, the one source of cost (decision 12). **An unknown model now logs an error** instead of silently recording $0 (`usage.ts:11-17`), because the spend cap (§10.4) would otherwise undercount. |
| Spend and limits | Before calling a provider, the gateway asks `authorizeSpend(ctx, { userId, kind })` (§10.4). This is the single plug-in point for rate limits, the global cap, and, once billing exists, quota. |
| Concurrency | **Later**: a `@convex-dev/workpool` per kind, so background quality calls can't use up OpenAI's org rate limit and starve live calls. The trigger is any 429 rate from OpenAI above about 1% (§10.9). |

**Where the vendor calls end up.**
- The Runway READY poll and consume stay in the Next route. They need the route's patience,
  not model logic, and `connectMs` already measures them.
- **AssemblyAI token minting moves into a Convex action** (`transcribe.token`). The browser
  calls it instead of `/api/transcribe/token`, and the route is deleted.
  - That puts the claim (§10.4), the log, and the key in one runtime.
  - `ASSEMBLYAI_API_KEY` moves to the Convex env and leaves Vercel.
  - **Approved (decision VIII).** A token is issued only for a live room the caller owns,
    and counts against the safety limits (§10.4 item 3).

**Confidence.** One gateway instead of seven hand-rolled call sites: 90%. Explicit timeouts
and zero retries on live calls: 90%. Config-driven model chains with fallback: 85%.

### 10.2 Retention of raw AI input and output (Now; folded into 0.2)

**Rule (approved, decision IV).**
- **Kept long-term:** the raw payload (`input`, `rawOutput`) of an aiCall that is
  **training-eligible at capture**, judged by `trainingEligible(snapshot)` on the practice
  or session it belongs to (§1).
- **Deleted after 30 days:** the raw payload of every other aiCall.
- **Kept until the account or practice is deleted:** the metadata row, with no payload. It
  holds kind, model, promptVersion, promptHash, latency, token and cost linkage, parsedOk,
  dropped reasons, error code, and payload sizes.
- Thirty days matches the debugging window. It also matches OpenAI's own standard
  abuse-monitoring window (to be confirmed, §5).

**Schema changes to `aiCalls` (§3).**
- `payloadExpiresAt?: number`: set at insert to `now + 30 days` unless the call is
  training-eligible. Unset means kept.
- `payloadDeletedAt?: number`.
- `inputBytes`, `outputBytes`, `fallbackFrom?: string`, and `attempts: number`.
- Index `by_payload_expiry ["payloadExpiresAt"]`.
- `trainingEligible` is decided once, at insert, from the snapshot. It never changes later,
  consistent with "past snapshots are never touched" (§1).
- Until 0.3a ships there are no snapshots, so **every payload gets the 30-day expiry**.
  This fails closed.
- Calls with no practice (`extract_scope` before the practice exists) are never eligible.

**Cleanup cron.**
- `aiCalls.expirePayloads` runs hourly.
- It reads `by_payload_expiry` up to `now`, 100 rows per mutation.
- For each row it deletes the storage blob, or clears the inline payload, and stamps
  `payloadDeletedAt`.
- It reschedules itself until the backlog is drained (the cron rule in §10.7).
- Volume, assuming 100k sessions a day and roughly 100 calls each: about 10M expiries a day.
  That is about 1.2 mutations a second at 100 per batch, well within Convex limits.
  Confidence 85%.

**Payload storage (decision X).**
- aiCalls payloads always go to file storage, never inline database fields, regardless of
  the 32 KB `blobRef` rule.
- Each payload is **gzip-compressed** before it is stored. Prompt text and JSON usually
  compress severalfold; 0.2 measures the real ratio. Compression runs in the gateway, with
  the Web `CompressionStream` if the default Convex runtime provides it, otherwise Node's
  `zlib` in a `"use node"` helper. 0.2 settles which.
- **Material text is stored by reference, not copied** (§3 item 3).
- Expiry is then a storage delete plus a small patch, not a rewrite of a large document.
- Document storage stays small, and database storage is the costlier tier on Convex.

**Training eligibility of the payload is narrower than the record's.** A kept payload is
still subject to de-identification at export (§12). Keeping it does not make it exportable.

The data map and D7 are updated to match (§4 D7; `docs/data-map.md`).

### 10.3 Access audit log (Now; new step 0.1b, before 0.2)

**Why.** D9 says "access is logged". Today nothing is logged. The operator commands added in
0.1 run with no record of who ran them.

**Schema.** `accessLog` (append-only):

```
// every row:
actor: string,      // "operator:<name>" | "cron:<name>" | "admin:<clerkId>"
action: union,      // "deletion.requestForUser", "deletion.status", "enforcement.suspend", ...
reason: string,     // required; ≤200 chars; e.g. a privacy request id or ticket

// plus exactly one target shape (a union in the schema, so a row can't
// name a target without the identifier it needs):
{ targetType: "user", targetHash: string }                          // HMAC of a Clerk id, never the raw id
{ targetType: "deletionJob", targetId: string, targetHash?: string } // the person's hash on account jobs
{ targetType: "dataset" | "config", targetId: string }               // tables a rollup or migration read; a config key
```

- The time is the row's `_creationTime`; there is no separate time field.
- **No index in 0.1b**, because nothing reads the log yet. Review and a future retention
  purge read through the built-in `by_creation_time`. The first step that looks entries up
  by person (a privacy request listing every action on someone) adds
  `by_target ["targetHash"]`, which sorts by creation time within a person.
- Later steps widen the union with their own target shapes (practice, session, export,
  privacy request) and actions.
- **No content, ever.** Only the action name, target, and reason.
- **Raw Clerk ids are never stored.** A log that kept them would undo deletion. Ids are
  hashed exactly as in `consentProofs`.
- **Exempt in `deletionRegistry.ts`**, with the reason "holds hashed targets; outlives
  deletion as the access record". It has no `userId` field, so the coverage test passes.
- Retention is `[COUNSEL: e.g. 2 years]`. A purge cron is added once counsel sets it.

**Writes.**
- One internal helper, `logAccess(ctx, entry)`, is the only writer.
- There is no update or delete function. Append-only is enforced by having no other path.
  The Convex dashboard can still edit rows; that is covered below.
- **Logging fails closed for operator actions:** if the log write fails, the operator
  action fails too, because they run in the same mutation. Ordinary user traffic never
  writes here.

**Coverage required in 0.1b.**

| Entry | Change |
|---|---|
| `deletion:requestForUser`, `deletion:resume`, `deletion:retryClerk` | Gain required args `operator` and `reason`, and log in the same mutation |
| `deletion:status` | **Becomes an internal mutation**, because a query cannot write. It gains `operator` and `reason` |
| `deletion.resumeStalled` (cron) | Logs `actor: "cron:resumeStalled"` per job resumed or failed |
| `usage:summary` | Logs one `dataset`-target row per run, naming the tables it reads (it reads every user's spend) |
| `materials:purgeStoredFiles`, `practices:backfillRollups` | Retired |
| `migrations:*` | Gain `operator` and `reason`, and log `operator:<name>` on the first call; the pages they schedule are not logged again |
| Every later operator, admin, or privacy entry (`exports.requestForUser`, `privacyRequests.*`, `admin.*`, enforcement in §10.5, `AI_MODELS` changes via a logged CLI wrapper) | Logs from the step that adds it. This becomes a convention line in §3 |

**What code cannot make true.** The Convex dashboard data browser, `npx convex data`, and the
Clerk dashboard all read user data without going through our functions. D9's "access is
logged" can only be claimed once:
1. Staff read user content only through logged internal functions, written as an internal
   policy.
2. Convex dashboard access is limited to named people (least privilege).
3. Convex confirms whether team-member dashboard access is audit-logged on our plan (§5).
4. Clerk confirms the same for its dashboard.

Until then, D9 keeps its bracket. Confidence 90% that the table plus the policy makes the
claim defensible. Confidence 90% that the dashboard caveat is real.

**"Who" is self-declared.** The Convex CLI carries no identity, so `operator` is
self-declared. The real control is who holds a Convex deploy key or dashboard seat. That
should be one or two people, listed in the Go-live checklist.

### 10.4 Cost and abuse controls (Now; new step 0.2c; launch blocker)

**Safety ceilings, not entitlements (decision VI).** The limits below protect against abuse
and runaway cost. They are the same for every user, paid or not. Per-tier plan limits come
later with billing, as a separate design that sits on top of them (item 6).

**Inventory of user-triggered paid actions.**

| Action | Provider and rough cost | Guard today | Gap |
|---|---|---|---|
| `sessions.create` → `/api/avatar/connect` → `avatars.mint` | Runway, about $1.02–1.10 per room | 5 connects per session (`usage.ts:72`); one live session **per practice** (`sessions.ts:121-127`); the 5-minute server clock | **No per-user limit.** A user can create unlimited practices and run one live room on each, **in parallel** |
| `/api/transcribe/token` | AssemblyAI, $0.0025 per streamed minute | Clerk sign-in only | **Not tied to a session.** Any signed-in user can mint unlimited tokens and stream outside any room |
| `practices.extractScope` (public action) | OpenAI fast | Input clamped to 12k chars in the prompt (`founder/prompts.ts:40`) | No rate limit, no claim; callable in a loop |
| `ingest.scopeFromUpload` | OpenAI fast, plus file parsing in the action | none | Same |
| `practices.create`, then `analyze`, `runAudit`, `blueprints.run` | OpenAI fast and quality, up to 60k chars of input | Claims collapse duplicates per practice (`practices.ts:248, 716`; `blueprints.ts:50`) | Unlimited practices per user |
| `blueprints.requestRefinement` | OpenAI quality | Once per blueprint (`canRequestRefinement`) | OK |
| `orchestrator.decide` | OpenAI fast | 8 s window per live session (`sessions.ts:369`) | Bounded per room; rooms are unbounded |
| `sessions.checkSignOff` | OpenAI fast | 1 s window per live session (`sessions.ts:393`) | Same |
| `sessions.generateDebrief` | OpenAI quality | Claim per session (`sessions.ts:553`) | Same |
| `materials.generateUploadUrl` | Convex storage | Sweep after 24 h (`materials.ts:81`) | No count or size limit per user |
| Later steps: `assessments` (0.7), exports (0.13), outcome email (1.1) | OpenAI, storage, Resend | Designed per step | Must go through `authorizeSpend` |

**Proposal.**

1. **Per-user rate limits.**
   - Use `@convex-dev/rate-limiter`, an official Convex component. It is not a new
     processor, and it is transactional with the mutation that checks it.
   - Token buckets per user and kind, defined in one config table:
     - live rooms: **1** at a time per user (item 2)
     - room-minutes: **60** per user per day, above a realistic same-day cram before a real
       pitch. A room reserves its full server clock (5 minutes) when it starts, and the
       minutes it didn't use are returned when it ends.
     - practices created: **20** per user per day
     - `extract_scope` and `scopeFromUpload`: a per-hour bucket, value proposed in 0.2c
     - transcription tokens: only for a live, owned session (item 3)
     - uploads: a per-day bucket and a per-file size cap on `generateUploadUrl`, values
       proposed in 0.2c
   - **Every value is a Convex env var whose code default is the same value**
     (`apps/app/src/lib/limits.ts`): `LIMIT_LIVE_ROOMS` (1), `LIMIT_ROOM_MINUTES_PER_DAY` (60),
     `LIMIT_PRACTICES_PER_DAY` (20), and `DAILY_SPEND_CAP_USD` (50). Adjusting one needs no
     code change or deploy. A missing or invalid value falls back to the code default and
     logs an error; it never means "no limit".
   - Confidence 90%.
2. **One live room per user**, not per practice.
   - `sessions.create` refuses a second live session across practices. It reuses the
     indexed live lookup, adding a `by_user_status` index.
   - This stops one account from holding several Runway slots at once (§10.8).
   - Confidence 90%.
3. **Transcription tokens tied to a room.**
   - `transcribe.token` (§10.1) mints only for a live session the caller owns, and at most
     a few per session (value proposed in 0.2c), mirroring `claimAvatarConnect`.
   - It counts against the safety limits (decision VIII): its streaming time falls inside
     the room's reserved minutes, and its cost goes into the daily spend counter.
   - Intake pitch recording gets its own small hourly bucket.
   - Confidence 90%.
4. **A global daily spend cap with safe degradation.**
   - `DAILY_SPEND_CAP_USD` lives in the Convex env, starting at **$50** (decision VI).
     At about $1.02 a room, that is under 50 full rooms a day across all users, fewer once
     OpenAI costs count. Raise it in the env as invite-only usage grows.
   - Spend is counted in a **sharded counter** (`@convex-dev/sharded-counter`) keyed by UTC
     day. It is incremented by the gateway after each call (actual cost), and by
     `claimAvatarConnect` at claim (the room's full $1.02 reserved up front).
   - A single counter document would be a global hot spot that every AI call writes, and
     sharding removes that. Confidence 90%.
   - **Degradation order**, each step tripping at a higher share of the cap:
     1. At 80%: report it (§10.9).
     2. At 100%: **refuse new rooms**, with the copy "Prestage is at capacity today; your
        practice is saved." New practices still get their read and audit, which are cheap.
        Rooms already live finish their clock.
     3. At 120%: also refuse new practices and refinements.
   - **Never shed:**
     - debriefs for rooms that ran: the user already spent the time, and it's one call
     - deletion and export
     - the outcome card
   - Confidence 85%.
5. **Free-tier abuse.**
   - Clerk's built-in controls (confirm the exact toggles in the dashboard):
     - bot sign-up protection (Cloudflare Turnstile)
     - blocking disposable email domains
     - blocking email subaddresses (`+tag`)
     - verified email required
     - Google sign-in, which already carries Google's own abuse checks
   - **The custom sign-in flow (`SignInFlow.tsx`) uses Clerk hooks, not Clerk's
     components.** Bot protection in a custom sign-up flow needs Clerk's captcha mount
     element rendered in the form, or it does nothing. Whatever sign-up form ships at public
     launch must include it. Confidence 85%.
   - Multiple accounts per person: per-user limits plus disposable-email blocking cover
     casual abuse. Device fingerprinting is **Later**. It adds a vendor and a disclosure.
     The trigger is a measured rate of rooms per new account above the expected baseline.
   - IP-level limits: Convex functions don't see the client IP. Vercel's firewall rate rules
     on `/api/avatar/*` are **Later**, with the same trigger.
6. **Plan entitlements when billing exists (a separate design).**
   - `authorizeSpend` is the plug-in point. A plan's monthly room allowance is checked
     there, keyed on the same counters, in addition to the safety ceilings above.
   - `claimAvatarConnect` and `sessions.create` already call it, so billing adds a lookup,
     not a new path.

**Launch blockers:** items 1–5, minus device fingerprinting and IP limits.

### 10.5 Trust and safety minimum (Now for the hooks; new step 0.14; launch blocker)

**Moderation provider.**
- OpenAI's moderation endpoint (`omni-moderation-latest`).
- It is free, takes text and images, and sends data to a processor we already disclose.
- The data map gains a purpose on the OpenAI processor, not a new vendor.
- Confidence 85%.

**What gets checked, and when.**

| Input | When | On a clear-abuse result |
|---|---|---|
| Brief (`practices.create`; `extractScope` input) | Before the write or the call, synchronously (about 100–300 ms) | Refuse with neutral copy. Write an `enforcement.flag` row to accessLog |
| Upload text | In `ingest.extract`, after text extraction | Mark the material `failed` with neutral copy. Flag |
| Speech (user turns) | **Once per session, at debrief time**, as one batched moderation call over the user's turns. Live per-turn checks would add latency and cost to every turn | Flag only. The debrief is not withheld |

- "Clear abuse" means a short list of categories at high scores: sexual content involving
  minors, credible threats of violence, and instructions for serious harm.
  - Self-harm signals route to a resources message, not enforcement.
  - Thresholds live in `apps/app/src/lib/moderation.ts` and are reviewed by counsel.
- Moderation calls go through the gateway as `kind: "moderation"`, so they are logged,
  timed, and rate-limited like every other call.
- **Confirm with Runway (§5)** what moderation it applies to the briefing and live
  conversation, so the two layers aren't duplicated.

**Suspension.**
- Enforcement uses **Clerk's ban** (Backend API, `POST /v1/users/{id}/ban`). It revokes the
  user's sessions and blocks sign-in.
- Every Convex function already requires a Clerk identity, so a ban fails closed everywhere,
  with no new check in `requireIdentity` and no per-request database read.
- Existing Convex tokens expire within about a minute.
- Unban uses the matching Clerk call.
- Confidence 85%.

**Record of enforcement.**
- Enforcement is written to `accessLog` (§10.3), not a second table:
  - `action: "enforcement.flag" | "enforcement.suspend" | "enforcement.unsuspend" | "enforcement.terminate"`
  - `reason` holds the policy clause and the moderation category, e.g. "D12: threats"
- One append-only record holds both "who did what" and "what was enforced".
- The current state is Clerk's ban flag, so there is one source of truth for "is this user
  suspended".
- Operator entries: `enforcement:suspend {clerkId, operator, reason}` and
  `enforcement:unsuspend`.
- **Counsel question:** whether a terminated account's hashed record may be kept to refuse
  re-registration (§4).

**Now vs Later.**
- The gateway's `moderation` kind (0.2) and the accessLog enforcement actions (0.1b) are
  **Now**: they shape those steps' schemas.
- The checks, the thresholds, and the suspend commands are step **0.14**, the last Tier 0
  step, after 0.11 publishes D12.
- An in-app appeal flow is **Later**. Appeals go to support@ until volume warrants one.

### 10.6 Prompt quality gates (Now; folded into 0.2b)

**Today.**
- `apps/app/scripts/eval-signoff.ts` is the only offline evaluation. It uses labeled fixtures
  (`apps/app/scripts/fixtures/signoff.json`) and a written bar: false sign-offs at or below 1%,
  caught at 95% or better.
- It prints to stdout and is run by hand.

**Proposal.**
1. A shared harness, `apps/app/scripts/eval/run.ts`, with one suite per prompt module:
   - `signoff` (moved from today's script)
   - `extract-scope`, with the honesty rule that a thin pitch produces mostly nulls
   - `audit`, checking grounding: every claim cites real text (`groundAudit` drop rate at
     or below a bar)
   - `blueprint`, checking parse success and that sealed fields stay in their fields
   - `debrief`, checking parse success, verbatim quotes that are really in the transcript,
     and no numeric score
   - `orchestrate`, checking the note's length and topic contract
   - Each suite has fixtures and a pass bar written in its file.
2. A run writes `evals/results/<module>@<PROMPT_VERSION>.json`, holding the bar, the scores,
   the model, the date, and pass or fail. The file is committed with the prompt change.
3. **The gate is a unit test.** `prompts.test.ts` already fails when a prompt's pinned hash
   changes until `PROMPT_VERSION` is bumped (§3). A second assertion fails unless a
   **passing** result file exists for the current `PROMPT_VERSION` and model chain. So no
   prompt version can merge without a recorded passing evaluation, and the unit suite itself
   never spends money.
4. Changing the model chain in `AI_MODELS` (§10.1) is gated the same way. The operator
   wrapper refuses a chain that has no passing result file for the current version.
5. Confidence 85%.

**Feedback and outcome data become the evaluation set later.** This is Later, after 0.9,
0.12, and 0.3b.
- Only **training-eligible** records may be used: building an evaluation set is "improving
  Prestage" under D1.
- Each is de-identified per §12 before it becomes a fixture.
- The candidates:
  - turns rated off-base or fair (0.9) become orchestration and persona cases
  - debrief items the user disputed, or that were graded `real_world_wrong` (0.12), become
    debrief cases
  - audit gaps rated "not a gap" become audit cases
- The trigger is a few hundred eligible labeled items per suite.

### 10.7 Scale review

**Conventions added to §3** (each 85% or higher):
- **Every cron drains.** A cron processes a bounded batch and reschedules itself while rows
  remain. It never runs a single `take(N)` and stops. This applies to `sweepOrphans`,
  `resumeStalled`, the outcome sweep (0.12), the export-expiry sweep (0.13), the
  source-orphan sweep (0.4), the abandoned-session sweep (0.10), and `expirePayloads`
  (§10.2).
- **No full-table `collect()` in a deployed function.** Developer one-offs that do this are
  deleted once run: `materials:purgeStoredFiles` (`materials.ts:103`) and
  `practices:backfillRollups` (`practices.ts:372`).
- **No global hot documents.** Global counters are sharded (§10.4).

**Table, job, and cron review.**

| Item | Hot document or contention | Unbounded growth | Full scans | Verdict |
|---|---|---|---|---|
| `sessions` (live room) | **The live room re-sends the whole session document on every transcript write.** RoomShell subscribes to `getLive` (`RoomShell.tsx:1173`), which returns the full document, transcript included. **The room page also subscribes to `listByPractice`** (`room/page.tsx:15`), which `collect()`s every session of the practice with its full transcript (`sessions.ts:176-189`). Each turn therefore re-reads every past transcript of that practice. Bandwidth per room grows with the square of its length. | Transcript capped at 240 turns today | — | **Now**: 0.6 already moves the transcript to `turns` and adds `userTurnCount`. Add to 0.6: `getLive` returns only room fields, and `listByPractice` reads only rollups. Confidence 90% |
| `sessions` writes per turn | The session document is patched by `addTranscriptEntry`, `claimOrchestrate`, and `claimSignOffCheck` within about a second of each other. Optimistic-concurrency retries stay within one user's session | — | — | Later. The trigger is visible mutation retries per room |
| `turns` (0.6) | `turnCount` is patched on the session per turn, by one writer per session | Bounded at 2,000 per session | — | OK as designed |
| `usageEvents` | — | About 50–100 rows per room; billions at scale | `usage:summary` pages 30 days of events **and sessions**. After 0.6 the session documents it reads are small | Later. The trigger is `summary` running over 2 minutes. Then use aggregates (below) |
| `aiCalls` (0.2) | — | The largest table by bytes | — | **Now**: payloads go to storage with a 30-day expiry (§10.2) |
| `materials` | — | Text inline up to 80k chars per row | — | Already moving to blobs in 0.4 |
| `practices.list` | — | One query per practice for its live session (`practices.ts:324-330`) | per user | Later. The trigger is users with 100 or more practices. Then paginate |
| `events` (0.10) | — | High volume | Dashboard range reads | Later, with the dashboard trigger |
| `outcomes` cron (0.12) | — | — | Indexed | **Now**: drain by rescheduling (convention) |
| `dataExports` build (0.13) | — | — | Per user, indexed | **Now (design)**: build the export **in sections**, one storage file per table packaged into the existing `jszip` dependency, never one in-memory JSON. A heavy user's turns and materials can reach tens of MB, near action memory limits. Confidence 80% |
| `deletionJobs` | — | Small | `resumeStalled` is bounded at 50 and indexed | OK |
| `accessLog` (0.1b) | — | Grows with operator actions only | — | OK |
| Spend counter (0.2c) | Global; would be hot | — | — | **Now**: sharded |
| `monthlySnapshots` (1.2) | — | — | `computeMonth` pages a month of 7 tables in one action | **Later**, with a set trigger (below) |

**When to move the dashboard off month scans.** Do it when any single table adds more than
about **1M rows in a month**, or `computeMonth` or `usage:summary` takes more than about
5 minutes. Then:
1. Maintain counters at write time with `@convex-dev/aggregate` for the headline metrics.
2. Use **Convex streaming export** to a warehouse (on Convex Pro; confirm) for cohort and
   calibration analysis. That keeps analytical scans off the production database.

Confidence 85% that monthly page-through is fine until then and wasteful after.

**Blob storage per active user.**
- Materials: about 20–300 KB of extracted text per practice.
- aiCalls payloads: roughly 0.3–1 MB per room. This is an estimate, dominated by the
  audit, blueprint, and debrief inputs of up to 60k chars each, and the per-turn live calls.
  0.2 measures it.
- With the 30-day expiry, steady state is about one month of payloads per active user, plus
  the eligible ones kept.
- Exports are transient (7 days).
- **Order of magnitude: a few MB per active user**, before compression and material
  references (§10.2) shrink it. That is cents per user per year at Convex's file-storage
  rates (confirm rates), against $1.02 per room. **Storage is not the cost risk; room
  minutes are.**
- Confidence 85%. The payload size is the uncertain input.
- **Later:** orchestration calls each resend up to the last 12 turns
  (`orchestrator.ts:52-59`), and every call of a kind repeats its fixed instructions. Once
  turns are immutable rows (0.6), excerpts can be stored as turn references, and fixed
  instructions by `promptVersion`. The trigger is a measured compressed payload above about
  1 MB per room (0.2 measures it).

**Cost model (decision X).** Storage grows linearly with active users, and it is minor: at
1,000 active users, a few MB each is a few GB in all. The cost that grows faster than users
is **database read bandwidth**. Today each live turn re-sends the session and re-reads every
past transcript of the practice, which grows with the square of the room's length. The 0.6
fixes (`getLive` returns only room fields; `listByPractice` reads only rollups) are the real
Convex cost lever, ahead of any storage work. The 1.2 dashboard tracks storage per active
user so a change in the trend is visible.

**What a 1,000x traffic day breaks first, in order.**
1. **Runway concurrency.** The code assumes **one concurrent realtime session for the whole
   org** (`connect/route.ts:77`, `session/route.ts:15`, `avatars.ts:163`, `sessions.ts:321`).
   A second simultaneous user waits up to 60 s, then sees "queued". At 1,000x, nearly every
   room fails. This is a **launch blocker** (§10.8). Confidence 95%.
2. **OpenAI org rate limits** (tokens and requests per minute, by usage tier). Live calls
   would start returning 429s. Today the SDK's two silent retries multiply the load. The
   gateway's jittered backoff, zero live retries, and the Later workpool fix this.
   Confidence 85%.
3. **The spend cap trips, by design.** Without it, the day's bill is unbounded.
4. **Bandwidth from the live room's subscriptions** (above), until 0.6 ships.
5. **AssemblyAI concurrent streams.** The limit is unknown (§10.8).
6. Convex's concurrent-action limit, from quality calls holding actions for 30–120 s. This
   is a plan question (§5). The workpool bounds it.

### 10.8 Vendor capacity

**What the code and docs say.**
- **Runway.** Comments in four places describe "the org's **single** concurrency slot".
  - The connect route polls up to 60 s for READY, and treated `NOT_READY` with `queued` as
    capacity (`connect/route.ts:121-148`) until the 0.1c follow-up. Testing showed that
    flag is not a capacity signal (below).
  - Ghost sessions are cancelled on every failure path, so they don't hold the slot.
  - The productionalization roadmap lists "Runway tier/concurrency/cost review at expected
    usage" as open (`docs/plans/2026-08-03-productionalization-roadmap.md:300-301`).
  - No configured limit exists in code.
- **AssemblyAI.** The code says nothing about limits.
  - The client reconnects twice per stream, then reports `error`
    (`founderTranscription.ts:6, 186-240`).
  - Tokens are minted per stream with a 60 s expiry (`transcribe/token/route.ts:25`).

**To confirm with Runway** (adds to §5):
1. Concurrent realtime sessions by plan tier, and how to raise them.
2. The rate limit on session creation.
3. The maximum session duration.
4. Whether `queued` means a real FIFO queue with an expected wait. Partly answered by
   testing (below): it is set during normal warm-up and not when the slot is full.
5. Regional capacity.
6. A status page or webhook for incidents.
7. Whether an abandoned session releases at its duration or sooner.
8. An enterprise or volume tier with an SLA.
9. How moving up a usage tier works, what each tier costs, and what the Builders Program's
   Tier 5 grants for realtime sessions (decision XI; full list in §5).

**To confirm with AssemblyAI:**
1. Concurrent Universal-Streaming sessions per account, and the rate of new sessions per
   minute.
2. Token-mint rate limits.
3. The maximum stream duration.
4. The behavior when a limit is hit (close code or HTTP status), so the client can tell
   capacity apart from a network drop.

**Proposed user-facing behavior when capacity is hit.** The Runway tier itself is a
go-live blocker that no code fixes. **Step 0.2d is conditional (decision VII):** its full
design waits for Runway's answer on concurrency (§5). If the tier Prestage gets covers
expected peak rooms, items 1 and 4 are not built; item 2 ships now in 0.1b either way.

1. **Admission before the room, not a 60-second wait inside it** (conditional).
   - `sessions.create` checks live room slots before creating the session. The count is
     read from a sharded counter of live Runway sessions, maintained at claim and release,
     against `RUNWAY_MAX_CONCURRENT` in the Convex env.
   - When full, the Counterpart stage shows "All counterparts are in session. We'll keep
     your place," with a live position from a `roomQueue` table (FIFO by `by_created`).
     It opens automatically when a slot frees, through the reactive query. Nothing is
     billed while waiting.
   - Confidence 85%.
2. **Fix today's copy (decision VII: now, in 0.1b).** "You're next"
   (`RoomShell.tsx:585-586`) is not true when more than one person is waiting, because
   nothing queues today. "{Name} is finishing another session" isn't true either: the slot
   is shared by the whole org, not held by one counterpart. The fix is an honest busy state
   with no queue position, for example "Prestage is busy right now. Try again shortly, or
   head back to your practice." When something is on the record, the second option stays
   "or end now and get your debrief from what's on the record." Confidence 90%.
3. **Start transcription before the avatar.**
   - Mint the transcription token and open the stream, then mint the Runway session.
   - A transcription capacity failure then costs nothing and says so: "Live transcription
     is unavailable right now; your practice is saved."
   - Confidence 80%. Verify the current order in `RoomShell.tsx` during 0.2d.
   - This item doesn't depend on the waiting line. If 0.2d is not built, it moves into
     0.2c.
4. **Report every capacity refusal** (§10.9), so the tier can be raised before users feel
   it.

**Found in testing (2026-11-23).** With one room live on account A, a cold-call room on
account B waited about a minute, then showed the generic "couldn't join the room" screen.
The busy copy from 0.1b never appeared.
- Runway did not flag B's waiting session `queued` while A held the slot, so the route
  returned `timeout`. The busy copy is shown only for `queued`, so today it is effectively
  unreachable.
- **`queued` is not a capacity signal** (0.1c outcome lines, 2026-11-23). A normal
  connect saw `NOT_READY` with `queued: true` on 5 of its 6 status checks before `READY`,
  and a connect after a refresh saw it too. A connect made while the slot was taken saw
  plain `NOT_READY` on all 169 checks, then timed out. Runway sets the flag during normal
  warm-up and not when our concurrency slot is full.
- Because of that, the route could show the busy screen wrongly: a slow but normal connect
  that saw `queued` during warm-up and then missed the 60-second deadline returned
  `queued`, not `timeout`. The 0.1c follow-up removed that mapping: every timeout is now
  `timeout`, whatever statuses were seen, and nothing returns `queued` until item 5. The
  `queued` code and the busy copy stay in place for it.
- **No silent retry after a timeout** (0.1c follow-up). The 0.1c outcome lines show normal
  connects reaching `READY` in 2 to 5 seconds (4.9 s, 2.0 s, 2.1 s), against 65 s for the
  connect that timed out while the slot was taken. A 60-second timeout therefore almost
  always means the slot is taken, and the room's one silent retry only doubled the wait to
  about two minutes. The room now shows the failure view at once after a timeout, from the
  route or from its own 70-second deadline; the Retry connection button stays. Other
  retryable failures (`unavailable`, `failed`) keep the one silent retry.
- Each room start in dev minted two Runway sessions. React's dev double mount aborted the
  first connect in the browser, but the route kept polling and held that session for up to
  60 s. A refresh or navigation during connect does the same in production. 0.1c releases
  the abandoned session at once; the extra session, its connect fee, and the connect it
  uses remain.
- Dev and prod use the same Runway API key (compared by hash, 2026-11-23), so they share
  the org's concurrency slot. A room on one deployment makes the other busy, and neither
  deployment's Convex can see the other's rooms.

**Conditional, with 0.2d (decision VII, §9 row 19): built before launch only if Runway's
concurrency limit stays low.**

5. **Check capacity before calling Runway.**
   - Before the connect claim, `avatars.mint` counts the deployment's live rooms that hold
     a Runway session against `RUNWAY_MAX_CONCURRENT` (default 1).
   - When full, it refuses at once with `queued`: no Runway session, no 60-second wait, no
     connect used. The count needs a small index on live sessions and returns only a
     number, never another user's data.
   - **Our own live-room count is the only reliable busy signal.** Runway's `queued` flag
     is not used for it: it is set during normal warm-up and not when the slot is full.
     Slot holders the count can't see (ghost sessions, the other deployment until §9 row
     31) still end as `timeout`.
   - This is 0.2d's admission without the waiting line. Confidence 85%.
6. **Busy shows the busy copy; every other failure keeps today's.** `queued` comes only
   from item 5's count (every timeout is already `timeout`, since the 0.1c follow-up). `timeout`, `failed`, `unavailable`, `cap`, and
   `complete` keep the current copy. The client's one silent retry is skipped for
   `queued`, as it already is for `timeout`, so a busy user isn't held through a second
   wait. Confidence 85%.

### 10.9 Observability (Sentry chosen, decision V; step 0.11b, shipped with 0.11)

**Today.**
- Errors go to `console.error` in Convex and Vercel logs.
- Nothing alerts.
- A deletion job that ends `failed` or `clerk_failed` is found only when someone runs
  `deletion:status`.

**Proposal.**
1. **Error tracking: Sentry** (decision V), on the free Developer plan, in both runtimes.
   - Next.js, server and client, through `@sentry/nextjs`.
   - Convex, through Convex's built-in exception reporting to Sentry. That is a Convex Pro
     feature; confirm the plan.
   - Settings, so that no brief, transcript, or material text can reach it:
     - `sendDefaultPii: false`
     - **no session replay** (it would capture confidential decks and transcripts, as the
       product-events comparison in §3 item 10 notes)
     - request and response bodies not attached
     - Sentry's server-side data scrubbing on, with its default scrubbers
     - `beforeBreadcrumb` drops console breadcrumbs, which carry whatever was logged
     - `beforeSend` drops event `extra` and request data, and **replaces the exception
       message with the error's type unless the error is one Prestage throws itself**.
       Library messages can echo input: a JSON parse error quotes the model output it
       failed on, and an SDK error can quote the request. Prestage's own errors carry fixed
       text. Confidence 85%.
     - `includeLocalVariables` left off (the Node default)
     - user identified only by the HMAC subject hash
   - Convex's built-in integration runs outside our `beforeSend`. 0.11b confirms what it
     sends and that it sends no function arguments (§5). If it does send them, Convex
     errors are reported from our own code instead.
   - **Sentry is a new processor**, disclosed in D6. It starts only when the 0.11 pages go
     live: the DSN is set at the flag flip (§9 row 25), and with no DSN the SDK sends
     nothing.
   - Confidence 85%.
2. **State-based alerts from one hourly cron, `ops.health`.** It reads indexed counts and
   reports each condition as a Sentry event with a stable fingerprint, so one condition
   makes one alert rather than a flood:
   - deletion jobs `failed` or `clerk_failed` (index `by_status_progress`): **in 0.11b**
   - exports `failed` (0.13)
   - gateway fallbacks and 429 rate over the last hour (0.2), from aiCalls `fallbackFrom`
     and `attempts`
   - spend at 80% and 100% of the cap, and any refusal by cap (0.2c)
   - room capacity refusals and queue length (0.2d)
   - moderation flags (0.14)
3. **Alert routing.** Sentry alert rules go to email, Slack later. A deletion or export
   failure pages the same day, because they carry legal deadlines (§18).
4. **Later: a log stream** (Convex to Axiom or Datadog) for search across Convex logs. The
   trigger is the first incident that needed log search beyond the Convex dashboard's
   retention. Confirm Convex log retention (§5).

Confidence 85% that error tracking plus a state-based health cron is the minimum a
consumer launch needs.

### 10.10 Placement in the sequence

The "now" items enter Tier 0 (§6) as follows:
- **0.1b** access log, plus the honest room-busy copy (decision VII)
- **0.1c** connect outcome logging, and release of aborted connects (found in testing)
- **0.2**, amended: gateway, aiCalls with 30-day payload retention, compressed payloads
  and material references, AssemblyAI minting in Convex, moderation kind
- **0.2b** prompt versions and the evaluation gate
- **0.2c** safety ceilings and the spend cap (decision VI)
- **0.2d** room admission and waiting line: **conditional** on Runway's answer
  (decision VII)
- **0.11b** observability (was 0.1c), right after 0.11 and live with it (decision V)
- **0.14** trust and safety

Scale conventions fold into 0.6, 0.12, and 0.13. New placeholders are in §9, rows 19–30.
