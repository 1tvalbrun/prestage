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
