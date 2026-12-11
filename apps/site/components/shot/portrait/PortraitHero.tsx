import Link from "next/link";
import { NavItems } from "@/components/NavItems";
import { Wordmark } from "@/components/Wordmark";
import { CTA } from "@/lib/links";
import { HERO_FRAME, withSpare } from "./geometry";

// Two buttons sharing the row under the hero frame.
const BUTTON = { flex: "1", justifyContent: "center", height: "48px", padding: "0 12px", fontSize: "15px" } as const;

/** The portrait hero: the header, headline and subcopy above Valeria's frame (PortraitRoom), the CTAs
 *  below it. A taller screen's spare height goes first to the frame, then a third into each gap:
 *  header to headline, subcopy to frame, frame to CTAs (--grow and --gap in shot.css). */
export function PortraitHero({ inert }: { inert: boolean }) {
  return (
    <div className="hero-left" inert={inert} data-shot-at="0" style={{ position: "absolute", inset: "0px", pointerEvents: "none" }}>
      {/* The phone header (the sticky one after the shot): the section links are hidden (shot.css). */}
      <nav style={{ position: "absolute", left: "20px", right: "20px", top: "12px", height: "40px", display: "flex", alignItems: "center", justifyContent: "space-between", pointerEvents: "auto" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center" }}>
          <Wordmark variant="light" height={20} />
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "13px" }}>
          <NavItems page="home" responsive />
        </div>
      </nav>

      <div style={{ position: "absolute", left: "20px", top: "calc(72px + var(--gap))", width: "350px", display: "flex", flexDirection: "column", gap: "14px", pointerEvents: "auto" }}>
        <h1 className="serif" style={{ margin: "0", fontSize: "38px", lineHeight: "1.04", fontWeight: "400", letterSpacing: "-0.02em", textWrap: "balance", color: "#111318" }}>What&apos;s the question you haven&apos;t prepared for?</h1>
        <p style={{ margin: "0", fontSize: "15.5px", lineHeight: "1.5", color: "#4E545E" }}>Rehearse your next interview, pitch, sale or audit with a live AI counterpart who has read your materials. Then get an honest debrief of what held and what didn&apos;t.</p>
      </div>

      <div style={{ position: "absolute", left: "20px", top: withSpare(HERO_FRAME.top + HERO_FRAME.height + 16, 1), width: "350px", display: "flex", gap: "10px", pointerEvents: "auto" }}>
        <a href={CTA.url()} className="btn-primary" style={BUTTON}>{CTA.label}</a>
        <a href="#how" className="btn-ghost" style={BUTTON}><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5v10.5M2.5 7.5 7 12l4.5-4.5" fill="none" stroke="#111318" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"></path></svg>See how it works</a>
      </div>
    </div>
  );
}
