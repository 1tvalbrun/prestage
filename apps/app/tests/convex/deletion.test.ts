import { afterEach, beforeEach, test } from "node:test"
import assert from "node:assert/strict"
import { api, internal } from "../../convex/_generated/api.js"
import { drainScheduled, startBackend, stubFetch, type Backend } from "./harness.ts"

const CLERK_ID = "user_owner"
const EMAIL = "sam+list@example.com"
const CONTACT = `/contacts/${encodeURIComponent(EMAIL)}`
const OPERATOR = { operator: "dev", reason: "request 1" }

let t: Backend
// Clerk and Resend as documented: whether the Clerk user still exists, how
// Clerk answers, and the addresses Resend holds.
let clerkUser: boolean
let clerkLookup: "up" | "down"
let clerkDeleteFailures: number
let contacts: Set<string>
let network: ReturnType<typeof stubFetch>
let logged: string[]
const originalConsole = { log: console.log, warn: console.warn, error: console.error }

beforeEach(() => {
  process.env.CLERK_SECRET_KEY = "test"
  process.env.RESEND_API_KEY = "test"
  process.env.CONSENT_PROOF_SALT = "a test salt"
  t = startBackend()
  clerkUser = true
  clerkLookup = "up"
  clerkDeleteFailures = 0
  contacts = new Set([CONTACT])
  logged = []
  for (const level of ["log", "warn", "error"] as const) {
    console[level] = (...args: unknown[]) => { logged.push(args.map(String).join(" ")) }
  }
  network = stubFetch((request) => {
    const url = new URL(request.url)
    if (url.host === "api.resend.com" && request.method === "DELETE") {
      return contacts.delete(url.pathname) ? Response.json({ deleted: true }) : Response.json({}, { status: 404 })
    }
    if (url.host !== "api.clerk.com") return Response.json({}, { status: 500 })
    if (request.method === "GET") {
      if (clerkLookup === "down") {
        return Response.json({ errors: [{ code: "unavailable", message: "try again" }] }, { status: 503 })
      }
      if (!clerkUser) return Response.json({}, { status: 404 })
      // The primary address is not the first one listed.
      return Response.json({
        primary_email_address_id: "idn_primary",
        email_addresses: [
          { id: "idn_old", email_address: "old@example.com" },
          { id: "idn_primary", email_address: EMAIL },
        ],
      })
    }
    if (clerkDeleteFailures > 0) {
      clerkDeleteFailures -= 1
      return Response.json({ errors: [{ code: "unavailable", message: "try again" }] }, { status: 503 })
    }
    clerkUser = false
    return Response.json({ deleted: true })
  })
})

afterEach(() => {
  network.restore()
  Object.assign(console, originalConsole)
})

const job = async () => {
  const [row] = await t.run((ctx) => ctx.db.query("deletionJobs").collect())
  return row
}
const waiting = () => t.run((ctx) => ctx.db.query("emailRemovals").collect())
const clerkLookups = () =>
  network.requests.filter(({ method, url }) => method === "GET" && url.includes("api.clerk.com")).length

const operatorDeletion = async () => {
  await t.withIdentity({ subject: CLERK_ID }).mutation(api.users.completeOnboarding, { lane: "founder" })
  await t.mutation(internal.deletion.requestForUser, { clerkId: CLERK_ID, ...OPERATOR })
  await drainScheduled(t)
}

test("an operator deletion removes the account's primary address from the update emails", async () => {
  await operatorDeletion()
  assert.equal((await job()).status, "done")
  assert.equal(clerkUser, false)
  assert.equal(contacts.has(CONTACT), false)
  assert.deepEqual(await waiting(), [])
})

test("a Settings deletion looks nothing up: the request already queued its address", async () => {
  const user = t.withIdentity({ subject: CLERK_ID, email: EMAIL })
  await user.mutation(api.users.completeOnboarding, { lane: "founder" })
  await user.mutation(api.users.deleteAccount, {})
  await drainScheduled(t)
  assert.equal((await job()).status, "done")
  assert.equal(clerkLookups(), 0)
  assert.equal(contacts.has(CONTACT), false)
})

test("a failed lookup keeps the Clerk user for a retry, which finishes the removal", async () => {
  clerkLookup = "down"
  await operatorDeletion()
  const failed = await job()
  assert.equal(failed.status, "clerk_failed")
  assert.equal(failed.error?.includes("Clerk refused the lookup (503"), true)
  assert.equal(clerkUser, true)
  assert.equal(contacts.has(CONTACT), true)

  clerkLookup = "up"
  await t.mutation(internal.deletion.retryClerk, { clerkId: CLERK_ID, ...OPERATOR })
  await drainScheduled(t)
  assert.equal((await job()).status, "done")
  assert.equal(contacts.has(CONTACT), false)
})

test("a retried Clerk delete does not look the address up or queue it again", async () => {
  clerkDeleteFailures = 1
  await operatorDeletion()
  assert.equal((await job()).status, "clerk_failed")
  await t.mutation(internal.deletion.retryClerk, { clerkId: CLERK_ID, ...OPERATOR })
  await drainScheduled(t)
  assert.equal((await job()).status, "done")
  assert.equal(clerkLookups(), 1)
  assert.deepEqual(await waiting(), [])
})

test("the address is never logged, on success or failure", async () => {
  clerkLookup = "down"
  await operatorDeletion()
  clerkLookup = "up"
  await t.mutation(internal.deletion.retryClerk, { clerkId: CLERK_ID, ...OPERATOR })
  await drainScheduled(t)
  assert.equal(logged.length > 0, true)
  assert.equal(logged.some((line) => line.includes("sam")), false)
})
