import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";
import { NavItems } from "@/components/NavItems";
import { CTA } from "@/lib/links";
import { PlayShot } from "./PlayShot";

/** `live`: in the scrolling shot, where the story can play; a still frame links to the section instead. */
export function HeroLeft({ inert, live }: { inert: boolean; live: boolean }) {
  return (
    <div className="hero-left" inert={inert} data-shot-at="0" style={{ position: "absolute", inset: "0px", pointerEvents: "none" }}>
     <nav style={{ position: "absolute", left: "96px", right: "84px", top: "28px", height: "48px", display: "flex", alignItems: "center", justifyContent: "space-between", pointerEvents: "auto" }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px", color: "#111318", fontWeight: "600", fontSize: "17px", textDecoration: "none" }}>
       <Wordmark variant="light" height={24} />
      </Link>
      {/* The same nav as the sticky and FAQ headers (NavItems), at their 1440 sizes */}
      <div style={{ display: "flex", alignItems: "center", gap: "28px", fontSize: "14px" }}>
       <NavItems page="home" responsive={false} />
      </div>
     </nav>
    
     <div style={{ position: "absolute", left: "96px", top: "176px", width: "620px", display: "flex", flexDirection: "column", gap: "28px", pointerEvents: "auto" }}>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
       <span style={{ height: "34px", padding: "0 14px", borderRadius: "999px", background: "#E6ECFD", border: "1px solid #C9D6FB", color: "#1A44B0", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "500" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#2459E0" }}></span>Interview</span>
       <span style={{ height: "34px", padding: "0 14px", borderRadius: "999px", background: "#fff", border: "1px solid #DEDCD6", color: "#3F444D", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#B9B6AE" }}></span>Sales</span>
       <span style={{ height: "34px", padding: "0 14px", borderRadius: "999px", background: "#fff", border: "1px solid #DEDCD6", color: "#3F444D", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#B9B6AE" }}></span>Founder</span>
       <span style={{ height: "34px", padding: "0 14px", borderRadius: "999px", background: "#fff", border: "1px solid #DEDCD6", color: "#3F444D", display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "14px" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#B9B6AE" }}></span>Audit</span>
      </div>
      <h1 className="serif" style={{ margin: "0", fontSize: "76px", lineHeight: "1.02", fontWeight: "400", letterSpacing: "-0.02em", color: "#111318" }}>What&apos;s the question you haven&apos;t prepared for?</h1>
      <p style={{ margin: "0", width: "520px", fontSize: "20px", lineHeight: "1.5", color: "#4E545E" }}>Rehearse your next interview, pitch, sales call or audit with a live AI counterpart who has read your materials. Then get an honest debrief of what held and what didn&apos;t.</p>
      <div style={{ display: "flex", gap: "12px" }}>
       <a href={CTA.url()} className="btn-primary">{CTA.label}</a>
       {live ? <PlayShot /> : <a href="#how" className="btn-ghost"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5v10.5M2.5 7.5 7 12l4.5-4.5" fill="none" stroke="#111318" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"></path></svg>See how it works</a>}
      </div>
      <div className="mono" style={{ fontSize: "11px", color: "#6B7079", display: "flex", alignItems: "center", gap: "10px" }}><span style={{ width: "18px", height: "1px", background: "#B9B6AE" }}></span>Every question traces back to your materials</div>
     </div>
    </div>
  );
}
