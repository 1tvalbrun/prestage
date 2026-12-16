import { afterEach, beforeEach, test } from "node:test"
import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import { startBackend, stubFetch } from "./harness.ts"

const SECRET = Buffer.from("a test signing secret").toString("base64")
const EMAIL = "sam+list@example.com"
const CONTACT = `/contacts/${encodeURIComponent(EMAIL)}`
const ENTRY_CREATED = {
  type: "waitlistEntry.created",
  data: { object: "waitlist_entry", id: "wle_1", email_address: EMAIL, status: "pending" },
}

// Resend as documented, for one audience: which addresses it holds and which
// of them are in the audience.
let contacts: Set<string>
let audience: Set<string>
let resendStatus: number
let network: ReturnType<typeof stubFetch>
let logged: string[]
const originalConsole = { log: console.log, warn: console.warn, error: console.error }

beforeEach(() => {
  process.env.CLERK_WEBHOOK_SECRET = `whsec_${SECRET}`
  process.env.RESEND_API_KEY = "test"
  process.env.RESEND_AUDIENCE_ID = "aud_1"
  contacts = new Set()
  audience = new Set()
  resendStatus = 200
  logged = []
  for (const level of ["log", "warn", "error"] as const) {
    console[level] = (...args: unknown[]) => { logged.push(args.map(String).join(" ")) }
  }
  network = stubFetch(async (request) => {
    if (resendStatus !== 200) {
      return Response.json({ message: `rejected ${EMAIL}` }, { status: resendStatus })
    }
    const path = new URL(request.url).pathname
    if (request.method === "GET" && path === CONTACT) {
      return contacts.has(EMAIL) ? Response.json({ id: "c_1" }) : Response.json({}, { status: 404 })
    }
    if (request.method === "POST" && path === "/contacts") {
      const body = await request.json()
      contacts.add(body.email)
      for (const segment of body.segments) if (segment.id === "aud_1") audience.add(body.email)
      return Response.json({ id: "c_1" })
    }
    if (request.method === "POST" && path === `${CONTACT}/segments/aud_1`) {
      audience.add(EMAIL)
      return Response.json({ id: "aud_1" })
    }
    return Response.json({}, { status: 500 })
  })
})

afterEach(() => {
  network.restore()
  Object.assign(console, originalConsole)
})

const deliver = (event: object, secret = SECRET) => {
  const body = JSON.stringify(event)
  const timestamp = String(Math.floor(Date.now() / 1000))
  const signature = createHmac("sha256", Buffer.from(secret, "base64"))
    .update(`msg_1.${timestamp}.${body}`)
    .digest("base64")
  return startBackend().fetch("/webhooks/clerk", {
    method: "POST",
    headers: {
      "svix-id": "msg_1",
      "svix-timestamp": timestamp,
      "svix-signature": `v1,${signature}`,
    },
    body,
  })
}

test("a new waitlist entry joins the Resend audience", async () => {
  const response = await deliver(ENTRY_CREATED)
  assert.equal(response.status, 200)
  assert.deepEqual([...audience], [EMAIL])
})

test("a forged event is refused and nothing is sent to Resend", async () => {
  const forged = Buffer.from("someone else's secret").toString("base64")
  const response = await deliver(ENTRY_CREATED, forged)
  assert.equal(response.status, 400)
  assert.equal(network.requests.length, 0)
})

test("a redelivered event leaves the contact as it was", async () => {
  await deliver(ENTRY_CREATED)
  const before = network.requests.length
  const response = await deliver(ENTRY_CREATED)
  assert.equal(response.status, 200)
  // Creating the contact again could undo an unsubscribe.
  const creates = network.requests
    .slice(before)
    .filter(({ method, url }) => method === "POST" && url.endsWith("/contacts"))
  assert.deepEqual(creates, [])
  assert.deepEqual([...audience], [EMAIL])
})

test("someone Resend already knows is added without being re-created", async () => {
  contacts.add(EMAIL)
  const response = await deliver(ENTRY_CREATED)
  assert.equal(response.status, 200)
  assert.deepEqual([...audience], [EMAIL])
  assert.equal(network.requests.some(({ url }) => url.endsWith("/contacts")), false)
})

test("other Clerk events are acknowledged and ignored", async () => {
  const response = await deliver({ ...ENTRY_CREATED, type: "waitlistEntry.updated" })
  assert.equal(response.status, 200)
  assert.equal(network.requests.length, 0)
})

test("a Resend failure asks Clerk to retry and logs no address", async () => {
  resendStatus = 429
  const response = await deliver(ENTRY_CREATED)
  assert.equal(response.status, 500)
  assert.equal((await response.text()).includes(EMAIL), false)
  assert.equal(logged.length > 0, true)
  assert.equal(logged.some((line) => line.includes("sam")), false)
})

test("a network failure logs no address, even when the error quotes the url", async () => {
  network.restore()
  network = stubFetch((request) => {
    throw new TypeError(`error sending request for url (${request.url})`)
  })
  const response = await deliver(ENTRY_CREATED)
  assert.equal(response.status, 500)
  assert.equal(logged.some((line) => line.includes("sam")), false)
})

for (const name of ["CLERK_WEBHOOK_SECRET", "RESEND_API_KEY", "RESEND_AUDIENCE_ID"]) {
  test(`without ${name} the webhook fails closed`, async () => {
    delete process.env[name]
    assert.equal((await deliver(ENTRY_CREATED)).status, 500)
    assert.equal(network.requests.length, 0)
  })
}
