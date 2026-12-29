import { afterEach, beforeEach, test } from "node:test"
import assert from "node:assert/strict"
import { api, internal } from "../../convex/_generated/api.js"
import { startBackend, stubFetch, type Backend } from "./harness.ts"

const EMAIL = "sam+list@example.com"
const CONTACT = `/contacts/${encodeURIComponent(EMAIL)}`

let t: Backend
// The addresses Resend holds, and how it answers: "down" never responds.
let contacts: Set<string>
let resend: "up" | "down" | "limited"
let network: ReturnType<typeof stubFetch>
let logged: string[]
const originalConsole = { log: console.log, warn: console.warn, error: console.error }

beforeEach(() => {
  process.env.RESEND_API_KEY = "test"
  t = startBackend()
  contacts = new Set([CONTACT, "/contacts/someone.else%40example.com"])
  resend = "up"
  logged = []
  for (const level of ["log", "warn", "error"] as const) {
    console[level] = (...args: unknown[]) => { logged.push(args.map(String).join(" ")) }
  }
  network = stubFetch((request) => {
    if (resend === "down") throw new TypeError(`error sending request for url (${request.url})`)
    if (resend === "limited") return Response.json({ message: `slow down ${EMAIL}` }, { status: 429 })
    const path = new URL(request.url).pathname
    if (request.method !== "DELETE") return Response.json({}, { status: 500 })
    return contacts.delete(path) ? Response.json({ deleted: true }) : Response.json({}, { status: 404 })
  })
})

afterEach(() => {
  network.restore()
  Object.assign(console, originalConsole)
})

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 5))
  await t.finishInProgressScheduledFunctions()
}

// A deleted Clerk id cannot onboard again while its deletion job is open
// (users.completeOnboarding), so a test that deletes twice uses two ids.
const deleteAccount = async (subject = "user_owner") => {
  const user = t.withIdentity({ subject, email: EMAIL })
  await user.mutation(api.users.completeOnboarding, { lane: "founder" })
  await user.mutation(api.users.deleteAccount, {})
  await settle()
}

const users = () => t.run((ctx) => ctx.db.query("users").collect())
const waiting = () => t.run((ctx) => ctx.db.query("emailRemovals").collect())
const sweep = () => t.action(internal.updateEmails.removePending, {})

test("deleting an account removes its address from Resend, and only its own", async () => {
  await deleteAccount()
  assert.deepEqual([...contacts], ["/contacts/someone.else%40example.com"])
  assert.deepEqual(await waiting(), [])
})

for (const outage of ["down", "limited"] as const) {
  test(`Resend ${outage}: the account is still deleted and the sweep finishes the removal`, async () => {
    resend = outage
    await deleteAccount()
    assert.deepEqual(await users(), [])
    assert.equal(contacts.has(CONTACT), true)
    assert.equal((await waiting()).length, 1)

    resend = "up"
    await sweep()
    assert.equal(contacts.has(CONTACT), false)
    // The address is kept only until it is gone from Resend.
    assert.deepEqual(await waiting(), [])
  })
}

test("one address Resend refuses does not hold up the next", async () => {
  network.restore()
  network = stubFetch(({ url }) =>
    Response.json({}, { status: url.endsWith(CONTACT) ? 429 : 200 })
  )
  await t.run(async (ctx) => {
    await ctx.db.insert("emailRemovals", { email: EMAIL })
    await ctx.db.insert("emailRemovals", { email: "someone.else@example.com" })
  })
  await sweep()
  assert.deepEqual((await waiting()).map(({ email }) => email), [EMAIL])
})

test("an address Resend never had, or already removed, counts as removed", async () => {
  contacts.clear()
  await deleteAccount()
  assert.deepEqual(await waiting(), [])
})

test("missing configuration keeps the removal waiting", async () => {
  delete process.env.RESEND_API_KEY
  await deleteAccount()
  assert.deepEqual(await users(), [])
  assert.equal((await waiting()).length, 1)
})

test("a token without an email still deletes the account", async () => {
  const user = t.withIdentity({ subject: "user_owner" })
  await user.mutation(api.users.completeOnboarding, { lane: "founder" })
  await user.mutation(api.users.deleteAccount, {})
  await settle()
  assert.deepEqual(await users(), [])
  assert.equal(network.requests.length, 0)
})

test("failures are logged without the address", async () => {
  for (const outage of ["down", "limited"] as const) {
    resend = outage
    await deleteAccount(`user_${outage}`)
  }
  assert.equal(logged.length > 0, true)
  assert.equal(logged.some((line) => line.includes("sam")), false)
})

test("the address is not passed to the scheduler, which shows its arguments", async () => {
  await deleteAccount()
  // The deletion's own steps are scheduled too; none may carry the address.
  const jobs = await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())
  assert.equal(jobs.some((job) => job.name.startsWith("updateEmails")), true)
  assert.equal(jobs.some((job) => JSON.stringify(job.args).includes("sam")), false)
})
