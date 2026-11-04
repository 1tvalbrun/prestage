# Prestage — Project Context

## What This Is
The interview before the interview. A user brings a pitch, a sale, an audit,
or a job interview (four lanes) and is interrogated live by a photoreal
counterpart, a Runway avatar character chosen or met at the Counterpart
stage. Flow: Brief → Read → Audit → Counterpart → Room → Verdict, ending in a
debrief (qualitative feedback, what didn't hold, to-dos — no numeric scoring)
with the counterpart's spoken verdict. The word is "counterpart" everywhere
the lane is unknown; lane copy uses the role (investor, buyer, prospect,
assessor, interviewer). "Panel" and "panelist" survive only as internal keys
(the /panel route, the transcript speaker type).
Stage keys and route names differ (read → /analyze, verdict → /report); the
mapping lives in src/components/simulation/flow/FlowShell.tsx.

## Stack
Next.js 16.2, TypeScript strict, Tailwind CSS v4, shadcn/ui, Convex,
OpenAI SDK, @runwayml/avatars-react, @runwayml/sdk, pnpm

## Critical: Tailwind v4
NO tailwind.config.ts — it does not exist in this project.
All theme config lives in src/app/globals.css inside @theme blocks.
Use CSS custom properties: var(--color-primary), var(--font-display) etc.

## Key Decisions
- Convex handles database, server functions, and real-time updates
- OpenAI: gpt-4o-mini by default everywhere; OPENAI_MODEL_FAST (orchestration)
  and OPENAI_MODEL_QUALITY (audit, report) override it — set them in the
  Convex deployment env, which actions read (not .env.local)
- Runway GWM Avatars: one AvatarProvider session per room (1-on-1 with the
  chosen counterpart); avatar personality lives on the Runway Character, with
  per-session personality/startScript overrides from /api/avatar/connect
- Clerk auth, invite-only (Restricted mode): Google + email sign-in. Every
  public Convex function calls requireIdentity (convex/guard.ts); Next
  middleware (src/proxy.ts) gates pages and API routes
- Data is scoped per user: practices, sessions, and usageEvents carry the
  Clerk userId, list queries filter by_user, single-doc reads go through
  ownedOrNull (someone else's doc reads as missing). Materials inherit
  ownership from their practice
- Every table holding user data is named in convex/deletionRegistry.ts so the
  deletion cascade (convex/deletion.ts) reaches it; a test fails until a new
  table is listed there or exempted with its reason
- useQuery/useMutation/useAction from convex/react for all data

## Code Rules
Full engineering standards, how this codebase is written and reviewed, live in
[docs/engineering-standards.md](docs/engineering-standards.md). Project-specific
conventions on top of those:
- No semicolons
- Const arrow functions only; Handle prefix on event handlers (handleClick, handleSubmit)
- Early returns over nested conditionals
- Tailwind utility classes only, no inline styles or CSS modules
- No tailwind.config.ts; theme lives in globals.css @theme
- Zod for external data validation
- All external API calls in /convex/ actions or /api/ route handlers only
- Any change that adds or alters collected personal data, a stored field, or
  a vendor updates docs/data-map.md in the same step

## Do Not
- Call the product Prestage Prep. The domain is prestageprep.ai; the name is
  Prestage
- Create tailwind.config.ts (Tailwind v4 uses CSS-first config)
- Add a public Convex function or API route without an identity check
- Leave TODOs or placeholders
- Use useState for data that belongs in Convex
- Commit. Ever. The developer is the only one who commits, after reviewing
  the diff. No git add/commit/stash workarounds; leave work uncommitted in
  the tree and stop for review.
- Add Co-Authored-By or "Generated with" attribution lines to commit
  messages or PR descriptions.
