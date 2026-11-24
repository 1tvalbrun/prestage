import Link from "next/link";
import { NavItems, type Page } from "@/components/NavItems";
import { Wordmark } from "@/components/Wordmark";

/** The white header that floats over the page sections (the same nav as the hero header; NavItems).
 *  On the landing page it fades in as it rises to the top (site-nav-rise, sections.css). */
export function SiteNav({ page }: { page: Page }) {
  const home = page === "home";
  return (
    <nav aria-label="Main" className={home ? "site-nav site-nav-rise" : "site-nav"}>
      <Link href={home ? "#" : "/"} style={{ display: "flex", alignItems: "center", gap: "10px", color: "#111318", fontWeight: "600", fontSize: "16px", textDecoration: "none" }}>
        <Wordmark variant="light" height={22} />
      </Link>
      <div className="site-nav-links">
        <NavItems page={page} responsive />
      </div>
    </nav>
  );
}
