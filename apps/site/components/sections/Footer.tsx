import Link from "next/link";
import type { Page } from "@/components/NavItems";
import { MotionToggle } from "@/components/MotionToggle";
import { Wordmark } from "@/components/Wordmark";
import { CONTACT_EMAIL } from "@/lib/seo";

const LINK = { color: "#3F444D", textDecoration: "none" } as const;

/** The landing page's footer has links; the other pages' have only the wordmark and the fine print. The
 *  landing page separates its sections with space alone, so its footer has no top rule. */
export function Footer({ page }: { page: Page }) {
  const home = page === "home";
  return (
    <footer className="site-footer" style={{ borderTop: home ? undefined : "1px solid #E4E2DC", display: "flex", flexDirection: "column", gap: "24px" }}>
      <div className="footer-top">
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", color: "#111318", fontWeight: "600", fontSize: "16px", textDecoration: "none" }}>
          <Wordmark variant="light" height={20} />
        </Link>
        {home && (
          <div className="footer-links">
            <a href="#how" style={LINK}>How it works</a>
            <a href="/privacy" style={LINK}>Privacy</a>
            <a href="/terms" style={LINK}>Terms</a>
            <a href={`mailto:${CONTACT_EMAIL}`} style={LINK}>Contact</a>
            <MotionToggle />
          </div>
        )}
      </div>
      <div className="footer-bottom"><span className="mono">AI-generated practice simulation with AI-generated characters. It can be wrong. Not professional advice.</span><span>© 2026 Prestage</span></div>
    </footer>
  );
}
