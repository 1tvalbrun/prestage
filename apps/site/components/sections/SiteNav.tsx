import Link from "next/link";
import { NavItems, type Page } from "@/components/NavItems";
import { Wordmark } from "@/components/Wordmark";

const LOGO = { display: "flex", alignItems: "center", gap: "10px", color: "#111318", fontWeight: "600", fontSize: "16px", textDecoration: "none" } as const;

/** The white header that floats over the page sections (the same nav as the hero header; NavItems).
 *  On the landing page it fades in as it rises to the top (site-nav-rise, sections.css). */
export function SiteNav({ page }: { page: Page }) {
  const home = page === "home";
  const wordmark = <Wordmark variant="light" height={22} />;
  return (
    <nav aria-label="Main" className={home ? "site-nav site-nav-rise" : "site-nav"}>
      {/* On the landing page, back to the top, gliding like the section links (SectionNavigation). */}
      {home ? <a href="#top" aria-label="Prestage, back to top" style={LOGO}>{wordmark}</a> : <Link href="/" style={LOGO}>{wordmark}</Link>}
      <div className="site-nav-links">
        <NavItems page={page} responsive />
      </div>
    </nav>
  );
}
