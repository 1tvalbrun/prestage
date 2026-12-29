import { cronJobs } from "convex/server"
import { internal } from "./_generated/api"

const crons = cronJobs()

// Uploaded files are deleted as soon as they are read; a file or its text
// older than a day is left from an abandoned intake (materials.sweepOrphans).
crons.interval("sweep orphaned files", { hours: 1 }, internal.materials.sweepOrphans, {})

// Removes deleted accounts from the update emails when the first try, right
// after the deletion, didn't get through (updateEmails.removePending).
crons.interval("retry update email removals", { hours: 1 }, internal.updateEmails.removePending, {})

// Deletion jobs whose scheduled step threw get resumed, then marked failed
// (deletion.resumeStalled).
crons.interval("resume stalled deletions", { hours: 1 }, internal.deletion.resumeStalled, {})

export default crons
