// Every table that holds a user's data, and how the deletion cascade
// (convex/deletion.ts) reaches it. Pure data, so the coverage test
// (src/lib/deletionRegistry.test.ts) can hold it against the real schema: a
// table with a userId or practiceId field fails that test until it is listed
// here or exempted below with its reason. deletion.ts must implement a read
// for every name listed — its mapped types make a missing one a compile error.

// Rows owned through a practice, deleted by their by_practice index once the
// practice row itself is gone. Order is deletion order.
export const PRACTICE_TABLES = ["sessions", "usageEvents", "materials"] as const

// Rows owned by the user that may hang off no practice (intake extraction
// usage carries no practiceId, and an upload belongs to no practice until
// one takes it), deleted by their by_user index after every practice has
// gone.
export const USER_TABLES = ["sessions", "usageEvents", "uploads"] as const

// Deleted by the request itself, before the cascade starts, so everything
// below them reads as missing at once.
export const PARENT_TABLES = ["users", "practices"] as const

// Holds no user data, or deliberately outlives deletion.
export const EXEMPT_TABLES: Record<string, string> = {
  avatars: "persona to Runway Character mapping; no user data",
  deletionJobs: "the cascade's own bookkeeping; userId is cleared when the job finishes",
  consentProofs: "outlives deletion by design (plan §11); salted hash, no userId",
  accessLog: "holds hashed targets; outlives deletion as the access record (plan §10.3)",
  emailRemovals:
    "written by the account deletion itself; holds the address only until Resend confirms its removal (convex/updateEmails.ts)",
}
