import Link from "next/link"
import { Waitlist } from "@clerk/nextjs"
import { SITE_LINK, SiteShell } from "@/components/auth/SiteShell"
import { siteClerkAppearance } from "@/components/auth/siteClerkAppearance"

export const metadata = { title: "Request access · Prestage" }

// The site's links carry the picked room as ?room=. Clerk's waitlist stores
// only an email address, so it is accepted and unused.
const WaitlistPage = () => (
  <SiteShell
    title="Request access to Prestage"
    intro="Prestage is invite-only while we test it. Leave your email to ask for a place."
  >
    <Waitlist appearance={siteClerkAppearance} signInUrl="/sign-in" />
    <p className="text-center text-[13.5px] leading-[1.55] text-site-ink-3">
      We&apos;ll email you when your access is ready, plus occasional Prestage updates.
      Unsubscribe anytime.{" "}
      <Link href="/privacy" className={SITE_LINK}>
        Privacy policy
      </Link>
    </p>
  </SiteShell>
)

export default WaitlistPage
