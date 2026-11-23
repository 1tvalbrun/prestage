import test from "node:test"
import assert from "node:assert/strict"
import type { GenericValidator } from "convex/values"
import schema from "../../convex/schema.ts"
import {
  EXEMPT_TABLES,
  PARENT_TABLES,
  PRACTICE_TABLES,
  USER_TABLES,
} from "../../convex/deletionRegistry.ts"

// The deletion cascade can only delete what the registry names, so every
// table holding a user's data must be named. A failure here means a new
// table or field needs a place in convex/deletionRegistry.ts (and a reader
// in convex/deletion.ts) before it ships.

// A table whose rows come in several shapes (accessLog) has a union
// validator; its fields are every member's.
const fieldsOf = (validator: GenericValidator): string[] => {
  if (validator.kind === "object") return Object.keys(validator.fields)
  if (validator.kind === "union") return validator.members.flatMap(fieldsOf)
  return []
}

const tables = Object.entries(schema.tables).map(([name, table]) => ({
  name,
  fields: fieldsOf(table.validator),
}))

const userReached: ReadonlySet<string> = new Set([...USER_TABLES, ...PARENT_TABLES])
const practiceReached: ReadonlySet<string> = new Set(PRACTICE_TABLES)
const exempt = (name: string) => Object.hasOwn(EXEMPT_TABLES, name)

test("every table with a userId is deleted by user or exempt", () => {
  const missing = tables
    .filter(({ name, fields }) => fields.includes("userId") && !userReached.has(name) && !exempt(name))
    .map(({ name }) => name)
  assert.deepEqual(missing, [])
})

test("every table with a practiceId is deleted with its practice or exempt", () => {
  const missing = tables
    .filter(
      ({ name, fields }) =>
        fields.includes("practiceId") && !practiceReached.has(name) && !exempt(name)
    )
    .map(({ name }) => name)
  assert.deepEqual(missing, [])
})

test("every schema table is classified", () => {
  const classified = new Set([...userReached, ...practiceReached, ...Object.keys(EXEMPT_TABLES)])
  assert.deepEqual(
    tables.map(({ name }) => name).filter((name) => !classified.has(name)),
    []
  )
})

test("the registry names only real tables", () => {
  const names = new Set(tables.map(({ name }) => name))
  const listed = [...userReached, ...practiceReached, ...Object.keys(EXEMPT_TABLES)]
  assert.deepEqual(
    listed.filter((name) => !names.has(name)),
    []
  )
})

test("an exemption states its reason", () => {
  for (const reason of Object.values(EXEMPT_TABLES)) assert.ok(reason.trim().length > 0)
})
