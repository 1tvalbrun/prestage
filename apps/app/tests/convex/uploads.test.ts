import { afterEach, beforeEach, test } from "node:test"
import assert from "node:assert/strict"
import { api, internal } from "../../convex/_generated/api.js"
import type { Id } from "../../convex/_generated/dataModel"
import { docx, drainScheduled, startBackend, stubFetch, type Backend } from "./harness.ts"

const DECK_TEXT = "CourtTime books tennis courts for clubs"
const SCOPE = { name: "CourtTime" }

let t: Backend
let network: ReturnType<typeof stubFetch>
const owner = () => t.withIdentity({ subject: "user_owner" })
const stranger = () => t.withIdentity({ subject: "user_stranger" })

beforeEach(() => {
  process.env.OPENAI_API_KEY = "test"
  t = startBackend()
  network = stubFetch(() =>
    Response.json({ choices: [{ message: { content: JSON.stringify(SCOPE) } }] })
  )
})

afterEach(async () => {
  await t.finishInProgressScheduledFunctions()
  network.restore()
})

const store = (blob: Blob): Promise<Id<"_storage">> => t.run((ctx) => ctx.storage.store(blob))

const fileExists = (storageId: Id<"_storage">): Promise<boolean> =>
  t.run(async (ctx) => (await ctx.db.system.get(storageId)) !== null)

const ownedUpload = async (blob?: Blob) => {
  const storageId = await store(blob ?? (await docx(DECK_TEXT)))
  await owner().mutation(api.materials.claimUpload, { storageId })
  return storageId
}

const readUpload = (storageId: Id<"_storage">) => ({
  storageId,
  fileName: "deck.docx",
  packId: "founder",
})

const material = (storageId: Id<"_storage">) => ({ storageId, name: "deck.docx", size: 1000 })

const founderScope = async () => {
  const { getPack } = await import("../../src/domains/registry.ts")
  return Object.fromEntries(
    getPack("founder")
      .scopeFields.filter((field) => field.required || field.key === getPack("founder").subjectField)
      .map((field) => [field.key, field.options?.[0]?.label ?? "CourtTime"])
  )
}

const materialRows = () => t.run((ctx) => ctx.db.query("materials").collect())
const uploadRows = () => t.run((ctx) => ctx.db.query("uploads").collect())

test("another user's file id is rejected before anything reads it", async () => {
  const storageId = await ownedUpload()
  await assert.rejects(
    stranger().action(api.ingest.scopeFromUpload, readUpload(storageId)),
    /Upload not found/
  )
  assert.equal(network.requests.length, 0)
  assert.equal(await fileExists(storageId), true)
})

test("a file nobody claimed is rejected", async () => {
  const storageId = await store(await docx(DECK_TEXT))
  await assert.rejects(
    owner().action(api.ingest.scopeFromUpload, readUpload(storageId)),
    /Upload not found/
  )
})

test("a file that is already claimed cannot be claimed by someone else", async () => {
  const storageId = await ownedUpload()
  await assert.rejects(
    stranger().mutation(api.materials.claimUpload, { storageId }),
    /Upload not found/
  )
})

test("another user's file id cannot become a material", async () => {
  const storageId = await ownedUpload()
  const scope = await founderScope()
  await assert.rejects(
    stranger().mutation(api.practices.create, {
      packId: "founder",
      scope,
      materials: [material(storageId)],
    }),
    /Upload not found/
  )
  assert.deepEqual(await materialRows(), [])
})

test("the file is gone after ingest", async () => {
  const storageId = await ownedUpload()
  await owner().action(api.ingest.scopeFromUpload, readUpload(storageId))
  assert.match(network.requests[0].body, new RegExp(DECK_TEXT))
  assert.equal(await fileExists(storageId), false)
})

test("the file is gone even when the model call fails", async () => {
  network.restore()
  network = stubFetch(() => Response.json({ error: { message: "no" } }, { status: 400 }))
  const storageId = await ownedUpload()
  await assert.rejects(owner().action(api.ingest.scopeFromUpload, readUpload(storageId)))
  assert.equal(await fileExists(storageId), false)
})

test("a practice created after autofill keeps the text the file was read for", async () => {
  const storageId = await ownedUpload()
  await owner().action(api.ingest.scopeFromUpload, readUpload(storageId))
  const practiceId = await owner().mutation(api.practices.create, {
    packId: "founder",
    scope: await founderScope(),
    materials: [material(storageId)],
  })
  const [row] = await materialRows()
  assert.equal(row.practiceId, practiceId)
  assert.equal(row.status, "ready")
  assert.match(row.text ?? "", new RegExp(DECK_TEXT))
  assert.equal(row.storageId, undefined)
  assert.deepEqual(await uploadRows(), [])
  // Nothing is left to settle, so create itself has to start the audit.
  const scheduled = await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect())
  assert.deepEqual(scheduled.map((job) => job.name), ["practices:runAuditInternal"])
})

test("a practice created before autofill reads the file once, then drops it", async () => {
  const storageId = await ownedUpload()
  await owner().mutation(api.practices.create, {
    packId: "founder",
    scope: await founderScope(),
    materials: [material(storageId)],
  })
  const [{ _id: materialId }] = await materialRows()
  await t.action(internal.ingest.extract, { materialId })
  const [row] = await materialRows()
  assert.equal(row.status, "ready")
  assert.match(row.text ?? "", new RegExp(DECK_TEXT))
  assert.equal(await fileExists(storageId), false)
})

// Extraction is scheduled, so holding the clock keeps it from running until
// the test has looked at the file.
test("a practice created while autofill is reading keeps its file", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] })
  const storageId = await ownedUpload()
  const scope = await founderScope()
  const read = Blob.prototype.arrayBuffer
  const reading = context.mock.method(Blob.prototype, "arrayBuffer", async function (this: Blob) {
    reading.mock.restore()
    await owner().mutation(api.practices.create, {
      packId: "founder",
      scope,
      materials: [material(storageId)],
    })
    return read.call(this)
  })
  await owner().action(api.ingest.scopeFromUpload, readUpload(storageId))
  assert.equal((await materialRows()).length, 1)
  assert.equal(await fileExists(storageId), true)
})

test("a file already attached to a practice cannot be used again", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] })
  const storageId = await ownedUpload()
  const practice = {
    packId: "founder",
    scope: await founderScope(),
    materials: [material(storageId)],
  }
  await owner().mutation(api.practices.create, practice)
  await assert.rejects(owner().mutation(api.practices.create, practice), /Upload not found/)
  await assert.rejects(
    owner().action(api.ingest.scopeFromUpload, readUpload(storageId)),
    /Upload not found/
  )
  assert.equal((await materialRows()).length, 1)
})

// Rows written before uploads had owners: no upload row points at their file.
const materialFromBefore = async (fields: { status: "extracting" | "ready"; text?: string }) => {
  const storageId = await store(await docx(DECK_TEXT))
  const ids = await t.run(async (ctx) => {
    const practiceId = await ctx.db.insert("practices", {
      userId: "user_owner",
      name: "CourtTime",
      packId: "founder",
      status: "ready",
      scope: {},
    })
    const materialId = await ctx.db.insert("materials", {
      practiceId,
      storageId,
      name: "deck.docx",
      fileType: "docx",
      size: 1000,
      ...fields,
    })
    return { practiceId, materialId }
  })
  return { ...ids, storageId }
}

test("a material still extracting when ownership shipped finishes", async () => {
  const { materialId, storageId } = await materialFromBefore({ status: "extracting" })
  await t.action(internal.ingest.extract, { materialId })
  const [row] = await materialRows()
  assert.equal(row.status, "ready")
  assert.match(row.text ?? "", new RegExp(DECK_TEXT))
  assert.equal(await fileExists(storageId), false)
})

test("a practice from before ownership shipped still deletes, file and all", async () => {
  const { practiceId, storageId } = await materialFromBefore({ status: "ready", text: DECK_TEXT })
  await owner().mutation(api.practices.remove, { id: practiceId })
  await drainScheduled(t)
  assert.deepEqual(await materialRows(), [])
  assert.equal(await fileExists(storageId), false)
})

test("an unreadable file is dropped and its material says why", async () => {
  const storageId = await ownedUpload(new Blob(["not a docx"]))
  await assert.rejects(owner().action(api.ingest.scopeFromUpload, readUpload(storageId)))
  assert.equal(await fileExists(storageId), false)
  await owner().mutation(api.practices.create, {
    packId: "founder",
    scope: await founderScope(),
    materials: [material(storageId)],
  })
  const [row] = await materialRows()
  assert.equal(row.status, "failed")
  assert.match(row.failureReason ?? "", /Couldn't read this file/)
})

test("deleting the practice deletes the text", async () => {
  const storageId = await ownedUpload()
  await owner().action(api.ingest.scopeFromUpload, readUpload(storageId))
  const id = await owner().mutation(api.practices.create, {
    packId: "founder",
    scope: await founderScope(),
    materials: [material(storageId)],
  })
  await owner().mutation(api.practices.remove, { id })
  await drainScheduled(t)
  assert.deepEqual(await materialRows(), [])
  assert.deepEqual(await uploadRows(), [])
})

test("deleting the account deletes uploads that never reached a practice", async () => {
  const read = await ownedUpload()
  await owner().action(api.ingest.scopeFromUpload, readUpload(read))
  const unread = await ownedUpload()
  await owner().mutation(api.users.deleteAccount, {})
  await drainScheduled(t)
  assert.deepEqual(await uploadRows(), [])
  assert.equal(await fileExists(unread), false)
})

test("the sweep drops abandoned uploads, text and file", async () => {
  const read = await ownedUpload()
  await owner().action(api.ingest.scopeFromUpload, readUpload(read))
  const unread = await ownedUpload()
  await t.mutation(internal.materials.sweepOrphans, { olderThanMs: -1000 })
  assert.deepEqual(await uploadRows(), [])
  assert.equal(await fileExists(unread), false)
})

test("the sweep leaves uploads from an intake still open", async () => {
  const storageId = await ownedUpload()
  await t.mutation(internal.materials.sweepOrphans, {})
  assert.equal((await uploadRows()).length, 1)
  assert.equal(await fileExists(storageId), true)
})
