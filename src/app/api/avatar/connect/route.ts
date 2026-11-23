import { NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import RunwayML from "@runwayml/sdk"
import { ConvexHttpClient } from "convex/browser"
import { z } from "zod"
import { api } from "@convex/_generated/api"
import type { Id } from "@convex/_generated/dataModel"

const RUNWAY_API = "https://api.dev.runwayml.com"

// This handler legitimately holds the request open: mint plus a READY poll
// of up to 60s. On hosts with a shorter serverless default the platform
// kills it mid-poll and the client sees an opaque gateway error instead of
// the route's honest timeout code.
export const maxDuration = 120

const BodySchema = z.object({ avatarId: z.string().min(1) })

// What the route's outcome line records: the code the client received,
// "connected" on success, or "aborted" when the browser gave up first.
type Outcome =
  | "connected"
  | "aborted"
  | "queued"
  | "timeout"
  | "failed"
  | "cap"
  | "complete"
  | "unknown_avatar"
  | "unavailable"

// Runway's queued flag, counted apart in the outcome line. It is not a
// capacity signal: Runway sets it during normal warm-up and not when the
// slot is full (plan §10.8), so it never decides the response. "queued"
// is kept for the planned live-room count (§10.8 items 5 and 6).
const QUEUED_STATUS = "NOT_READY:queued"

// Runway's consume response is an external boundary like any other: a
// malformed payload should fail loudly here, not as an opaque client-side
// connect error holding once-consumable credentials.
const ConsumeSchema = z.object({
  url: z.string().min(1),
  token: z.string().min(1),
  roomName: z.string().min(1),
})

// The mint half — authorization, the billable connect claim, briefing
// composition, and the Runway session create — lives in Convex
// (avatars.mint), called with the caller's own token so every read inside
// is ownership-scoped. It moved there so the blueprint's sealed fields
// (questionPlan, rubric) never ride through a public query; this route only
// ever sees the Runway session id. The route keeps what needs its own
// Runway key and wall-clock patience: the READY poll, the consume exchange,
// and the best-effort cancel on every path that strands a minted session.
export const POST = async (req: NextRequest) => {
  const routeStartedAt = Date.now()
  // The body is read before anything else awaits. After the middleware runs,
  // Next (16.2 through 16.4, server/body-streams.js) swaps the request's
  // stream internals and drops its error listeners, so a browser disconnect
  // before the body is consumed throws an uncaught "Error: aborted"
  // (ECONNRESET). Once it is read, a disconnect is harmless.
  const rawBody = await req.json().catch(() => null)
  const { userId, getToken } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = BodySchema.safeParse(rawBody)
  if (!body.success) return NextResponse.json({ error: "avatarId required" }, { status: 400 })
  const { avatarId } = body.data

  // If the token or the env is missing, nothing can be authorized — refuse
  // (fail closed), same as an unknown avatar.
  const convexToken = await getToken({ template: "convex" }).catch(() => null)
  if (!convexToken || !process.env.NEXT_PUBLIC_CONVEX_URL) {
    return NextResponse.json({ error: "Unknown avatar" }, { status: 403 })
  }
  const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL)
  convex.setAuth(convexToken)

  const convexSessionId = req.nextUrl.searchParams.get("sessionId")
  if (!convexSessionId) return NextResponse.json({ error: "Unknown avatar" }, { status: 403 })
  const clientId = req.nextUrl.searchParams.get("clientId")
  if (!clientId) {
    return NextResponse.json({ error: "Missing client id", code: "unavailable" }, { status: 400 })
  }

  // One line per connect that gets this far, so what Runway actually
  // returned is on record (plan §10.8): the outcome, how many status checks
  // ran, and each status seen, with queued counted apart. No ids, no content.
  let polls = 0
  const statuses: Record<string, number> = {}
  const finish = (outcome: Outcome, response: NextResponse) => {
    const ms = Date.now() - routeStartedAt
    console.info(`[/api/avatar/connect] outcome ${JSON.stringify({ outcome, polls, statuses, ms })}`)
    return response
  }

  // Abandoned before the mint: no Runway session exists yet, so nothing is
  // created, billed, or released.
  if (req.signal.aborted) return finish("aborted", new NextResponse(null, { status: 499 }))

  // A thrown action covers both a malformed session id and a Runway create
  // failure; neither authorizes anything, and the client treats every
  // refusal without a distinct code as "unavailable".
  const mint = await convex
    .action(api.avatars.mint, {
      sessionId: convexSessionId as Id<"sessions">,
      clientId,
      avatarId,
    })
    .catch((err) => {
      console.warn("[/api/avatar/connect] mint failed:", err)
      return null
    })
  if (mint === null) {
    // The action may have completed — Runway session created, id persisted —
    // with only its response lost in transport. That ghost would bill and
    // hold the org's single concurrency slot for its full five minutes, so
    // sweep it from the doc's record. The claim's clientId gate means a
    // session another tab minted and still owns is never touched: this
    // sweep only fires when this client won the claim.
    const doc = await convex
      .query(api.sessions.get, { id: convexSessionId as Id<"sessions"> })
      .catch(() => null)
    if (doc?.roomClientId === clientId && doc.runwaySessionId) {
      await new RunwayML({ apiKey: process.env.RUNWAYML_API_SECRET }).realtimeSessions
        .delete(doc.runwaySessionId)
        .catch((err) => {
          console.warn("[/api/avatar/connect] ghost sweep after lost mint failed:", err)
        })
    }
    return finish(
      "unavailable",
      NextResponse.json(
        { error: "Couldn't verify the session. Try again.", code: "unavailable" },
        { status: 503 }
      )
    )
  }
  if (!mint.ok) {
    if (mint.code === "complete") {
      return finish(
        "complete",
        NextResponse.json({ error: "This session's time is up.", code: "complete" }, { status: 409 })
      )
    }
    if (mint.code === "cap") {
      return finish(
        "cap",
        NextResponse.json(
          { error: "Connection limit reached for this session", code: "cap" },
          { status: 429 }
        )
      )
    }
    if (mint.code === "unknown_avatar") {
      return finish("unknown_avatar", NextResponse.json({ error: "Unknown avatar" }, { status: 403 }))
    }
    return finish(
      "unavailable",
      NextResponse.json(
        { error: "Couldn't verify the session. Try again.", code: "unavailable" },
        { status: 503 }
      )
    )
  }
  const { runwaySessionId } = mint

  const client = new RunwayML({ apiKey: process.env.RUNWAYML_API_SECRET })

  // Every path that strands a minted session cancels it: it would otherwise
  // bill and hold the org's concurrency slot. Best-effort; the refusal is not.
  const release = async (after: string) => {
    await client.realtimeSessions.delete(runwaySessionId).catch((err) => {
      console.warn(`[/api/avatar/connect] cancel after ${after} failed:`, err)
    })
  }

  // The browser gave up (a retry, a refresh, a navigation, or dev's double
  // mount): nobody will read the answer, so stop and free the session now
  // instead of polling for the full minute.
  const abandoned = async () => {
    await release("abort")
    return finish("aborted", new NextResponse(null, { status: 499 }))
  }
  if (req.signal.aborted) return abandoned()

  const deadline = Date.now() + 60_000
  let sessionKey = ""
  while (Date.now() < deadline && !req.signal.aborted) {
    const status = await client.realtimeSessions.retrieve(runwaySessionId).catch((err) => {
      console.warn("[/api/avatar/connect] status check failed:", err)
      return null
    })
    if (!status) {
      await release("status check failure")
      return finish("failed", NextResponse.json({ error: "Session failed", code: "failed" }, { status: 500 }))
    }
    polls += 1
    const seen = status.status === "NOT_READY" && status.queued ? QUEUED_STATUS : status.status
    statuses[seen] = (statuses[seen] ?? 0) + 1
    if (status.status === "READY") {
      sessionKey = status.sessionKey
      break
    }
    if (status.status === "FAILED") {
      return finish("failed", NextResponse.json({ error: "Session failed", code: "failed" }, { status: 500 }))
    }
    await new Promise((r) => setTimeout(r, 250))
  }

  // Also before the room clock below: an abandoned attempt must not start it.
  if (req.signal.aborted) return abandoned()

  if (!sessionKey) {
    await release("timeout")
    return finish("timeout", NextResponse.json({ error: "Session timed out", code: "timeout" }, { status: 504 }))
  }

  // The avatar is READY: start the server-owned room clock now, not at the
  // claim — failed attempts before this point must not burn room time.
  // Best-effort: an unstamped clock means the room never time-lands, and
  // the idle rule still ends it. The connect time rides along so
  // production connects are measured.
  await convex
    .mutation(api.sessions.markRoomStarted, {
      id: convexSessionId as Id<"sessions">,
      connectMs: Date.now() - routeStartedAt,
    })
    .catch((err) => {
      console.warn("[/api/avatar/connect] room clock stamp failed:", err)
    })

  const consumeRes = await fetch(`${RUNWAY_API}/v1/realtime_sessions/${runwaySessionId}/consume`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${sessionKey}`, "Content-Type": "application/json" },
  })

  if (!consumeRes.ok) {
    // The client never learns this session's id (handleConnect throws on the
    // refusal), so nobody else can release it.
    await release("consume failure")
    return finish("failed", NextResponse.json({ error: "Consume failed", code: "failed" }, { status: 500 }))
  }

  const consumed = ConsumeSchema.safeParse(await consumeRes.json().catch(() => null))
  if (!consumed.success) {
    console.error("[/api/avatar/connect] malformed consume response:", consumed.error)
    // Credentials were minted but can't be handed over.
    await release("malformed consume")
    return finish("failed", NextResponse.json({ error: "Consume failed", code: "failed" }, { status: 500 }))
  }
  return finish(
    "connected",
    NextResponse.json({
      sessionId: runwaySessionId,
      serverUrl: consumed.data.url,
      token: consumed.data.token,
      roomName: consumed.data.roomName,
    })
  )
}
