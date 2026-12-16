import { httpRouter } from "convex/server"
import { verifyWebhook, type WebhookEvent } from "@clerk/backend/webhooks"
import { httpAction } from "./_generated/server"
import { addToAudience } from "./updateEmails"

// Clerk's webhook. Public by nature, so the signature is the identity check:
// nothing is read from the request until it verifies. Any non-2xx response
// makes Clerk retry.
const clerkWebhook = httpAction(async (_ctx, request) => {
  const signingSecret = process.env.CLERK_WEBHOOK_SECRET
  const apiKey = process.env.RESEND_API_KEY
  const audienceId = process.env.RESEND_AUDIENCE_ID
  if (!signingSecret || !apiKey || !audienceId) {
    console.error("[webhooks/clerk] missing configuration")
    return new Response("Not configured", { status: 500 })
  }

  let event: WebhookEvent
  try {
    event = await verifyWebhook(request, { signingSecret })
  } catch {
    return new Response("Invalid signature", { status: 400 })
  }
  if (event.type !== "waitlistEntry.created") return new Response(null, { status: 200 })

  const failure = await addToAudience(event.data.email_address, apiKey, audienceId)
  if (failure) {
    // Never the address: the entry id finds it in Clerk's dashboard.
    console.error(`[webhooks/clerk] ${event.data.id} not added to Resend: ${failure}`)
    return new Response("Try again", { status: 500 })
  }
  return new Response(null, { status: 200 })
})

const http = httpRouter()

http.route({ path: "/webhooks/clerk", method: "POST", handler: clerkWebhook })

export default http
