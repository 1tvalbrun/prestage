import Link from "next/link"
import { BTN_PRIMARY } from "@/components/shared/buttons"
import { Wordmark } from "@/components/shared/Wordmark"

export const metadata = { title: "Page not found · Prestage" }

const NotFound = () => (
  <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-surface px-5 py-10 text-center text-on-surface">
    <Wordmark className="h-7" />
    <h1 className="text-[26px] font-semibold tracking-[-.02em]">This page doesn&apos;t exist.</h1>
    <Link href="/" className={BTN_PRIMARY}>
      Back to Prestage
    </Link>
  </main>
)

export default NotFound
