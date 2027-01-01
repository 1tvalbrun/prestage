import test, { type TestContext } from "node:test"
import assert from "node:assert/strict"
import { relativeDay } from "./utils.ts"

// A zone with daylight saving, whatever machine runs this.
process.env.TZ = "America/New_York"

const at = (local: string) => new Date(local).getTime()

const setNow = (context: TestContext, local: string) =>
  context.mock.timers.enable({ apis: ["Date"], now: at(local) })

test("dates age by calendar day, not by 24 hours", (context) => {
  setNow(context, "2026-06-15T09:00")
  assert.equal(relativeDay(at("2026-06-15T00:05")), "Today")
  assert.equal(relativeDay(at("2026-06-14T20:00")), "Yesterday")
  assert.equal(relativeDay(at("2026-06-14T00:05")), "Yesterday")
  assert.equal(relativeDay(at("2026-06-13T22:00")), "Jun 13")
  assert.equal(relativeDay(null), "")
})

test("a few minutes before midnight is already yesterday", (context) => {
  setNow(context, "2026-06-15T00:03")
  assert.equal(relativeDay(at("2026-06-14T23:58")), "Yesterday")
})

test("the 23-hour day when clocks go forward is still one day", (context) => {
  setNow(context, "2026-03-09T09:00")
  assert.equal(relativeDay(at("2026-03-08T20:00")), "Yesterday")
  assert.equal(relativeDay(at("2026-03-07T22:00")), "Mar 7")
})

test("the 25-hour day when clocks go back is still one day", (context) => {
  setNow(context, "2026-11-01T23:50")
  assert.equal(relativeDay(at("2026-11-01T00:10")), "Today")
  context.mock.timers.setTime(at("2026-11-02T09:00"))
  assert.equal(relativeDay(at("2026-11-01T00:10")), "Yesterday")
  assert.equal(relativeDay(at("2026-10-31T22:00")), "Oct 31")
})

test("New Year: yesterday stays yesterday, older dates carry their year", (context) => {
  setNow(context, "2027-01-01T09:00")
  assert.equal(relativeDay(at("2026-12-31T20:00")), "Yesterday")
  assert.equal(relativeDay(at("2026-12-29T12:00")), "Dec 29, 2026")
})
