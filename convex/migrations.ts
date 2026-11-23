import { v } from "convex/values"
import { internalMutation } from "./_generated/server"
import { internal } from "./_generated/api"
import { logOperator, operatorArgs } from "./accessLog"

// One-off data fixes, run from the CLI. Each pages through its table with a
// cursor and re-schedules itself until the table is done, so no single
// transaction is unbounded. Progress lands in the deployment logs. The
// operator's first call is logged; the pages it schedules carry the same
// operator and reason but are not logged again.

// Usage rows whose practice or session was deleted before the cascade
// covered usageEvents (data-asset plan §F; dev holds 155 of them).
//   npx convex run migrations:sweepOrphanUsage '{"operator":"<you>","reason":"<why>"}'
export const sweepOrphanUsage = internalMutation({
  args: { cursor: v.optional(v.string()), ...operatorArgs },
  handler: async (ctx, args) => {
    if (args.cursor === undefined) {
      await logOperator(ctx, args, "migrations.sweepOrphanUsage", {
        targetType: "dataset",
        targetId: "usageEvents",
      })
    }
    const page = await ctx.db
      .query("usageEvents")
      .paginate({ numItems: 200, cursor: args.cursor ?? null })
    let deleted = 0
    for (const event of page.page) {
      const practiceGone = event.practiceId !== undefined && !(await ctx.db.get(event.practiceId))
      const sessionGone = event.sessionId !== undefined && !(await ctx.db.get(event.sessionId))
      if (!practiceGone && !sessionGone) continue
      await ctx.db.delete(event._id)
      deleted += 1
    }
    console.log(`[migrations.sweepOrphanUsage] deleted ${deleted}${page.isDone ? ", done" : ""}`)
    if (!page.isDone) {
      await ctx.scheduler.runAfter(0, internal.migrations.sweepOrphanUsage, {
        operator: args.operator,
        reason: args.reason,
        cursor: page.continueCursor,
      })
    }
  },
})

// Clears the retired closeDeliveredAt so the field can leave the schema.
//   npx convex run migrations:unsetCloseDeliveredAt '{"operator":"<you>","reason":"<why>"}'
export const unsetCloseDeliveredAt = internalMutation({
  args: { cursor: v.optional(v.string()), ...operatorArgs },
  handler: async (ctx, args) => {
    if (args.cursor === undefined) {
      await logOperator(ctx, args, "migrations.unsetCloseDeliveredAt", {
        targetType: "dataset",
        targetId: "sessions",
      })
    }
    const page = await ctx.db
      .query("sessions")
      .paginate({ numItems: 50, cursor: args.cursor ?? null })
    let cleared = 0
    for (const session of page.page) {
      if (session.closeDeliveredAt === undefined) continue
      await ctx.db.patch(session._id, { closeDeliveredAt: undefined })
      cleared += 1
    }
    console.log(`[migrations.unsetCloseDeliveredAt] cleared ${cleared}${page.isDone ? ", done" : ""}`)
    if (!page.isDone) {
      await ctx.scheduler.runAfter(0, internal.migrations.unsetCloseDeliveredAt, {
        operator: args.operator,
        reason: args.reason,
        cursor: page.continueCursor,
      })
    }
  },
})
