import { readdirSync } from "node:fs"
import { convexTest } from "convex-test"
import JSZip from "jszip"
import schema from "../../convex/schema.ts"

const CONVEX_DIR = new URL("../../convex/", import.meta.url)

const modules = Object.fromEntries(
  ["", "_generated/"].flatMap((dir) =>
    readdirSync(new URL(dir, CONVEX_DIR))
      .filter((file) => /^\w+\.(ts|js)$/.test(file))
      .map((file) => [
        `/convex/${dir}${file}`,
        () => import(new URL(`${dir}${file}`, CONVEX_DIR).href),
      ])
  )
)

export const startBackend = () => convexTest(schema, modules)

export type Backend = ReturnType<typeof startBackend>

// Runs what is due on the scheduler, and whatever that schedules in turn,
// until nothing due is left. Deletion moves in scheduled steps
// (convex/deletion.ts), so a test of what a deletion leaves behind waits
// for this first. Real timers: each round lets the zero-delay timers fire.
const DRAIN_ROUNDS = 100

export const drainScheduled = async (t: Backend) => {
  for (let round = 0; round < DRAIN_ROUNDS; round++) {
    await new Promise((resolve) => setTimeout(resolve, 5))
    await t.finishInProgressScheduledFunctions()
    const open = await t.run(async (ctx) =>
      (await ctx.db.system.query("_scheduled_functions").collect()).filter(
        (job) =>
          job.state.kind === "inProgress" ||
          (job.state.kind === "pending" && job.scheduledTime <= Date.now())
      )
    )
    if (open.length === 0) return
  }
  throw new Error(`Scheduled functions still running after ${DRAIN_ROUNDS} rounds`)
}

export const docx = async (text: string): Promise<Blob> => {
  const zip = new JSZip()
  zip.file("word/document.xml", `<w:document><w:t>${text}</w:t></w:document>`)
  return new Blob([await zip.generateAsync({ type: "arraybuffer" })])
}

// Replaces the network for one test: every request a function makes is
// recorded and answered by `respond`.
export const stubFetch = (respond: (request: Request) => Response | Promise<Response>) => {
  const original = globalThis.fetch
  const requests: { method: string; url: string; body: string }[] = []
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init)
    const body = await request.clone().text()
    requests.push({ method: request.method, url: request.url, body })
    return respond(request)
  }
  return { requests, restore: () => { globalThis.fetch = original } }
}
