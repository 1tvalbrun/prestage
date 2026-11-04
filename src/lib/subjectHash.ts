// The stand-in for a Clerk id on records that outlive the account: consent
// proofs and finished deletion jobs. HMAC-SHA-256 keyed by the server-only
// CONSENT_PROOF_SALT: the same id always yields the same value, so a former
// user's records can be found again from their Clerk id, and without the
// key nobody can go the other way or test a guessed id. Web Crypto, so it
// runs in Convex queries and mutations and in node tests alike.
export const subjectHash = async (salt: string, clerkId: string): Promise<string> => {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(salt),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(clerkId))
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("")
}
