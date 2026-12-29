import Link from "next/link"
import { redirect } from "next/navigation"
import { SignUp } from "@clerk/nextjs"
import { SITE_LINK, SiteShell } from "@/components/auth/SiteShell"
import { siteClerkAppearance } from "@/components/auth/siteClerkAppearance"

export const metadata = { title: "Create your account · Prestage" }

type SignUpPageProps = {
  params: Promise<{ "sign-up"?: string[] }>
  searchParams: Promise<{ __clerk_ticket?: string; __clerk_status?: string }>
}

// Clerk's invitation email lands here with __clerk_ticket, which <SignUp />
// redeems on its own. Its later steps (the Google callback, missing fields)
// are sub-paths without the ticket. Who may sign up is enforced by Clerk's
// access mode, not here; this only decides what an uninvited visitor reads.
const SignUpPage = async ({ params, searchParams }: SignUpPageProps) => {
  const { "sign-up": step } = await params
  const { __clerk_ticket: ticket, __clerk_status: status } = await searchParams

  // The invited address already has an account.
  if (status === "sign_in") redirect("/sign-in")
  if (status === "complete") redirect("/")

  if (!ticket && !step) {
    return (
      <SiteShell
        title="Prestage is invite-only"
        intro="To create an account, open the link in your invitation email."
      >
        <div className="flex flex-col items-center gap-5">
          <Link
            href="/waitlist"
            className="inline-flex h-[52px] items-center rounded-xl bg-site-blue px-6 text-[16px] font-semibold text-white hover:bg-site-blue-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-site-blue"
          >
            Request access
          </Link>
          <p className="text-[15px] text-site-ink-2">
            Already have an account?{" "}
            <Link href="/sign-in" className={SITE_LINK}>
              Sign in
            </Link>
          </p>
        </div>
      </SiteShell>
    )
  }

  return (
    <SiteShell
      title="Welcome to Prestage"
      intro="Create your account with the email address we invited."
    >
      <SignUp
        appearance={siteClerkAppearance}
        signInUrl="/sign-in"
        forceRedirectUrl="/welcome"
      />
    </SiteShell>
  )
}

export default SignUpPage
