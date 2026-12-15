import Link from "next/link";
import { NavCta } from "@/components/NavCta";
import { signInUrl } from "@/lib/links";

export type Page = "home" | "faq" | "other";

const LINK = { color: "#3F444D", textDecoration: "none" } as const;
// The current page is marked by colour and an underline, not weight, so marking it never changes
// the link's width and nothing in the header shifts between pages.
const CURRENT = { color: "#111318", textDecoration: "underline", textDecorationThickness: "1.5px", textUnderlineOffset: "6px" } as const;
const CTA_STYLE = { height: "40px", borderRadius: "10px", background: "#2459E0", color: "#fff", display: "flex", alignItems: "center", fontWeight: "600", textDecoration: "none", whiteSpace: "nowrap" } as const;

/**
 * The one nav: How it works · Trust · FAQ · Sign in · the CTA. The hero header in the shot,
 * the sticky header and the FAQ/404 header all render this, so the items, order and style can't
 * drift apart. On the landing page the section links are in-page anchors; elsewhere they go to
 * /#how and /#trust.
 *
 * `responsive` is for the page headers: it adds the classes that hide the section links and
 * tighten the spacing on phones (sections.css). The hero header lives in the fixed 1440×900
 * canvas, where viewport media queries don't apply, so it gets the fixed 1440 sizes inline.
 */
export function NavItems({ page, responsive }: { page: Page; responsive: boolean }) {
  const home = page === "home";
  const section = responsive ? "nav-secondary" : undefined;
  return (
    <>
      <a href={home ? "#how" : "/#how"} className={section} style={LINK}>How it works</a>
      <a href={home ? "#trust" : "/#trust"} className={section} style={LINK}>Trust</a>
      <Link href="/faq" aria-current={page === "faq" ? "page" : undefined} style={page === "faq" ? CURRENT : LINK}>FAQ</Link>
      <a href={signInUrl()} style={LINK}>Sign in</a>
      <NavCta className={responsive ? "nav-cta" : undefined} style={responsive ? CTA_STYLE : { ...CTA_STYLE, padding: "0 16px", fontSize: "14px" }} yieldToPicker={responsive && home} />
    </>
  );
}
