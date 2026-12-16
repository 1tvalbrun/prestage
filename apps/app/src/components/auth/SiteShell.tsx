import type { ReactNode } from "react"
import Image from "next/image"
import { Inter, Newsreader } from "next/font/google"
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-newsreader",
})

export const SITE_LINK =
  "rounded-sm text-site-blue underline underline-offset-2 hover:text-site-blue-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-site-blue"

// The marketing site's look for the pages its links and Clerk's invitation
// emails land on, so arriving at the app doesn't feel like leaving Prestage.
export const SiteShell = ({
  title,
  intro,
  children,
}: {
  title: string
  intro: string
  children: ReactNode
}) => (
  <main
    className={cn(
      inter.variable,
      newsreader.variable,
      "flex min-h-dvh flex-col bg-site-paper px-5 pb-12 font-[family-name:var(--font-inter)] text-site-ink scheme-light"
    )}
  >
    <header className="mx-auto flex h-16 w-full max-w-[1120px] items-center">
      <a
        href="https://prestageprep.ai"
        className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-site-blue"
      >
        <Image
          src="/brand/prestage-wordmark.svg"
          alt="Prestage"
          width={104}
          height={24}
          unoptimized
          priority
        />
      </a>
    </header>
    <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center gap-7 py-8">
      <div className="flex flex-col gap-3 text-center">
        <h1 className="text-balance font-[family-name:var(--font-newsreader)] text-[38px] leading-[1.05] tracking-[-.015em] md:text-[48px]">
          {title}
        </h1>
        <p className="text-pretty text-[16px] leading-[1.55] text-site-ink-2">{intro}</p>
      </div>
      {children}
    </div>
  </main>
)
