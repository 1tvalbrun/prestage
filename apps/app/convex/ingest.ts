"use node"

import { v } from "convex/values"
import { action, internalAction } from "./_generated/server"
import { api, internal } from "./_generated/api"
import {
  clampExtractedText,
  materialFileType,
  ooxmlText,
  type MaterialFileType,
} from "../src/lib/materials"
import type { Scope } from "../src/domains/types"
import { requireIdentity } from "./guard"
import type { ExtractionResult } from "./schema"

const extractPdf = async (buffer: ArrayBuffer): Promise<string> => {
  const { extractText, getDocumentProxy } = await import("unpdf")
  const pdf = await getDocumentProxy(new Uint8Array(buffer))
  const { text } = await extractText(pdf)
  return text.map((page, i) => `[page ${i + 1}] ${page}`).join("\n")
}

const extractZipXml = async (
  buffer: ArrayBuffer,
  fileType: "docx" | "pptx"
): Promise<string> => {
  const { default: JSZip } = await import("jszip")
  const zip = await JSZip.loadAsync(buffer)
  if (fileType === "docx") {
    const document = await zip.file("word/document.xml")?.async("string")
    return document ? ooxmlText(document, "w:t") : ""
  }
  const slidePaths = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
    .sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0]))
  const slides = await Promise.all(
    slidePaths.map(async (path, i) => {
      const xml = await zip.file(path)!.async("string")
      return `[slide ${i + 1}] ${ooxmlText(xml, "a:t")}`
    })
  )
  return slides.join("\n")
}

const extractXlsx = async (buffer: ArrayBuffer): Promise<string> => {
  // CJS interop: the bundled module surfaces its API on .default at runtime
  // even though the types say otherwise.
  const imported = await import("xlsx")
  const XLSX =
    typeof imported.read === "function"
      ? imported
      : (imported as unknown as { default: typeof imported }).default
  const workbook = XLSX.read(new Uint8Array(buffer), { type: "array" })
  return workbook.SheetNames.map(
    (name) => `[sheet ${name}]\n${XLSX.utils.sheet_to_csv(workbook.Sheets[name])}`
  ).join("\n")
}

const EXTRACTORS: Record<MaterialFileType, (buffer: ArrayBuffer) => Promise<string>> = {
  pdf: extractPdf,
  docx: (buffer) => extractZipXml(buffer, "docx"),
  pptx: (buffer) => extractZipXml(buffer, "pptx"),
  xlsx: extractXlsx,
}

const failureReason = (error: unknown): string => {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  if (/password|encrypted/i.test(message)) {
    return "This file is password-protected. Remove the password and re-upload."
  }
  return "Couldn't read this file. Re-export it and try again."
}

// Text or a reason, never a throw: both outcomes are stored.
const readFile = async (blob: Blob, fileType: MaterialFileType): Promise<ExtractionResult> => {
  try {
    const text = await EXTRACTORS[fileType](await blob.arrayBuffer())
    // Strip location markers before deciding emptiness — a PDF of images
    // yields "[page 1] [page 2]" with no actual words.
    const hasContent = text.replace(/\[(page|slide|sheet)[^\]]*\]/g, "").trim().length > 0
    return hasContent
      ? { status: "ready", text: clampExtractedText(text) }
      : {
          status: "failed",
          failureReason: "No readable text found. Scanned or image-only files can't be read yet.",
        }
  } catch (error) {
    return { status: "failed", failureReason: failureReason(error) }
  }
}

// Intake autofill: read a just-uploaded file and run it through the pack's
// scope extraction, before any practice exists. Reuses the one extraction
// path (practices.extractScope carries the honesty rule and the usage
// meter). The file is deleted as soon as it is read, before the model call;
// its text waits on the upload row for practices.create, and raw text never
// reaches the client.
export const scopeFromUpload = action({
  args: {
    storageId: v.id("_storage"),
    fileName: v.string(),
    packId: v.string(),
  },
  handler: async (ctx, args): Promise<Scope> => {
    await requireIdentity(ctx)
    const fileType = materialFileType(args.fileName)
    if (!fileType) throw new Error("Unsupported file type")
    let { state } = await ctx.runQuery(internal.materials.getOwnedUpload, {
      storageId: args.storageId,
    })

    if (state.status === "unread") {
      const blob = await ctx.storage.get(args.storageId)
      if (!blob) throw new Error("The upload didn't reach storage")
      const result = await readFile(blob, fileType)
      // Delete only after the text is committed: a practice created in
      // between takes the file over instead (materials.settleUpload).
      const settled = await ctx.runMutation(internal.materials.settleUpload, {
        storageId: args.storageId,
        result,
      })
      if (settled) await ctx.storage.delete(args.storageId)
      state = result
    }
    if (state.status === "failed") throw new Error(state.failureReason)

    return await ctx.runAction(api.practices.extractScope, {
      packId: args.packId,
      pitch: state.text,
      source: "deck",
    })
  },
})

export const extract = internalAction({
  args: { materialId: v.id("materials") },
  handler: async (ctx, args) => {
    const material = await ctx.runQuery(internal.materials.getForExtraction, {
      materialId: args.materialId,
    })
    if (!material) return

    const blob = material.storageId ? await ctx.storage.get(material.storageId) : null
    await ctx.runMutation(internal.materials.setExtractionResult, {
      materialId: args.materialId,
      result: blob
        ? await readFile(blob, material.fileType)
        : { status: "failed", failureReason: "The upload didn't reach storage. Try again." },
    })
    if (!blob) return

    // Kick the lane's prep stage once the last material settles; the claim
    // mutations collapse concurrent triggers to a single run. The last
    // material to settle is always the end of a change to the set (create
    // or attach), so a ready audit is re-run on purpose.
    const settled = await ctx.runQuery(internal.materials.allSettled, {
      practiceId: material.practiceId,
    })
    if (settled) {
      const kind = await ctx.runQuery(internal.practices.prepKind, {
        id: material.practiceId,
      })
      if (kind === "blueprint") {
        await ctx.scheduler.runAfter(0, internal.blueprints.runInternal, {
          id: material.practiceId,
        })
      } else {
        await ctx.scheduler.runAfter(0, internal.practices.runAuditInternal, {
          id: material.practiceId,
          force: true,
        })
      }
    }
  },
})
