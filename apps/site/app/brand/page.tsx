import type { Metadata } from "next";
import { Footer } from "@/components/sections/Footer";
import { SiteNav } from "@/components/sections/SiteNav";

// Not linked from anywhere yet and kept out of search (and out of the sitemap).
export const metadata: Metadata = { title: "Brand kit | Prestage", robots: { index: false, follow: false } };

// Copied from the Prestage Logo Pack.
const LOGOS = [
  { label: "Wordmark, for light backgrounds", file: "prestage-wordmark.svg", format: "SVG", background: "#FFFFFF" },
  { label: "Wordmark, for dark backgrounds", file: "prestage-wordmark-white.svg", format: "SVG", background: "#0D0F13" },
  { label: "Icon", file: "prestage-icon.svg", format: "SVG", background: "#FFFFFF" },
  { label: "Icon, 512 × 512", file: "prestage-icon.png", format: "PNG", background: "#FFFFFF" },
];

// The colours the site is built from.
const COLORS = [
  { name: "Blue", hex: "#2459E0", use: "Buttons, links, selection" },
  { name: "Deep blue", hex: "#1A44B0", use: "Hover and pressed" },
  { name: "Ink", hex: "#111318", use: "Headlines and text" },
  { name: "Slate", hex: "#4E545E", use: "Body copy" },
  { name: "Muted", hex: "#6B7079", use: "Labels and captions" },
  { name: "Paper", hex: "#F5F4F0", use: "Page background" },
  { name: "Line", hex: "#E4E2DC", use: "Borders and rules" },
  { name: "Night", hex: "#0D0F13", use: "Dark panels and the room" },
];

const TYPE = [
  { family: "Newsreader", use: "Headlines. Regular 400, roman and italic, with the optical-size axis.", style: { fontFamily: "var(--font-newsreader), serif", fontSize: "34px" } },
  { family: "Inter", use: "Interface and body copy. 400, 500 and 600.", style: { fontFamily: "var(--font-inter), sans-serif", fontSize: "24px", fontWeight: "500" } },
  { family: "JetBrains Mono", use: "Small labels, uppercase, letter-spaced 0.08em. 400.", style: { fontFamily: "var(--font-mono), monospace", fontSize: "15px", textTransform: "uppercase", letterSpacing: ".08em" } },
] as const;

const GRID = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" } as const;
const CARD = { borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E4E2DC", overflow: "hidden" } as const;
const LABEL = { margin: "0", fontSize: "11px", fontWeight: "400", color: "#6B7079" } as const;
const PLACEHOLDER = { borderRadius: "14px", border: "1px dashed #B9B6AE", color: "#6B7079", fontSize: "15px", lineHeight: "1.55" } as const;

export default function BrandPage() {
  return (
    <>
      <SiteNav page="other" />
      <main className="faq-main" style={{ display: "flex", flexDirection: "column", gap: "56px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>Brand kit</div>
          <h1 className="serif h-faq" style={{ margin: "0", lineHeight: "1.02", fontWeight: "400", letterSpacing: "-0.02em", color: "#111318" }}>Prestage, for press and partners.</h1>
        </div>

        <section aria-labelledby="brand-about" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 id="brand-about" className="mono" style={LABEL}>About Prestage</h2>
          <p style={{ ...PLACEHOLDER, margin: "0", padding: "24px", maxWidth: "680px" }}>[Placeholder: a short description of Prestage for press and partners. To be written.]</p>
        </section>

        <section aria-labelledby="brand-logos" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 id="brand-logos" className="mono" style={LABEL}>Logos</h2>
          <div style={GRID}>
            {LOGOS.map((logo) => (
              <div key={logo.file} style={CARD}>
                <div style={{ height: "140px", display: "flex", alignItems: "center", justifyContent: "center", background: logo.background }}>
                  <img src={`/brand/${logo.file}`} alt="" style={{ maxWidth: "70%", maxHeight: "96px" }} />
                </div>
                <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: "4px", borderTop: "1px solid #E4E2DC" }}>
                  <span style={{ fontSize: "14px", color: "#111318" }}>{logo.label}</span>
                  <a href={`/brand/${logo.file}`} download style={{ fontSize: "14px", fontWeight: "600" }}>Download {logo.format}</a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="brand-colors" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 id="brand-colors" className="mono" style={LABEL}>Colors</h2>
          <div style={GRID}>
            {COLORS.map((color) => (
              <div key={color.hex} style={CARD}>
                <div style={{ height: "88px", background: color.hex, borderBottom: "1px solid #E4E2DC" }}></div>
                <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "15px", fontWeight: "600", color: "#111318" }}>{color.name}</span>
                  <span className="mono" style={{ fontSize: "12px", color: "#4E545E" }}>{color.hex}</span>
                  <span style={{ fontSize: "13px", color: "#6B7079" }}>{color.use}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="brand-type" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 id="brand-type" className="mono" style={LABEL}>Type</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {TYPE.map((type) => (
              <div key={type.family} style={{ ...CARD, padding: "20px 24px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ ...type.style, color: "#111318" }}>{type.family}</span>
                <span style={{ fontSize: "14px", color: "#4E545E" }}>{type.use}</span>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="brand-screens" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 id="brand-screens" className="mono" style={LABEL}>Screenshots</h2>
          <div style={{ ...GRID, gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" }}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} style={{ ...PLACEHOLDER, aspectRatio: "16 / 10", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "16px" }}>[Placeholder: screenshot {n}]</div>
            ))}
          </div>
        </section>
      </main>
      <Footer page="other" />
    </>
  );
}
