import type { ComponentProps } from "react"
import type { SignUp } from "@clerk/nextjs"

// The marketing site's look (apps/site/app/globals.css) for Clerk's own
// components. Clerk derives shades from these, so they are concrete values;
// keep them in step with the --color-site-* tokens in globals.css.
const INK = "#111318"
const BLUE = "#2459e0"
const RED = "#b3261e"
const FOCUS_RING = { outline: `2px solid ${BLUE}`, outlineOffset: "3px" }

export const siteClerkAppearance: ComponentProps<typeof SignUp>["appearance"] = {
  variables: {
    colorPrimary: BLUE,
    colorBackground: "#ffffff",
    colorForeground: INK,
    colorMutedForeground: "#4e545e",
    colorInput: "#ffffff",
    colorInputForeground: INK,
    colorDanger: RED,
    borderRadius: "12px",
    fontFamily: "var(--font-inter), system-ui, sans-serif",
    fontSize: "15px",
  },
  elements: {
    rootBox: { width: "100%" },
    cardBox: {
      width: "100%",
      maxWidth: "100%",
      borderRadius: "20px",
      border: "1px solid #e4e2dc",
      boxShadow: "0 20px 60px rgba(17,19,24,.06)",
    },
    card: { boxShadow: "none", border: "none" },
    // The waitlist form's own heading is blanked (CLERK_COPY in layout.tsx).
    header: { "&:has(h1:empty)": { display: "none" } },
    formFieldInput: {
      height: "52px",
      maxHeight: "none",
      fontSize: "16px",
      // Clerk outlines fields with an 11% shadow, in a rule that outranks a
      // plain override. The outline is all that marks the field, so it needs
      // 3:1 on white.
      "&&&": { border: "1px solid #868b94", boxShadow: "none" },
      "&&&:focus": { borderColor: BLUE, boxShadow: "0 0 0 3px rgba(36,89,224,.2)" },
      "&&&[aria-invalid=true]": { borderColor: RED },
    },
    formButtonPrimary: {
      height: "52px",
      fontSize: "16px",
      fontWeight: "600",
      border: "none",
      background: BLUE,
      "&:hover": { background: "#1a44b0" },
      "&:focus-visible": FOCUS_RING,
      "&::after": { display: "none" },
    },
    socialButtonsBlockButton: {
      height: "52px",
      fontSize: "16px",
      border: "1px solid #d9d7d1",
      "&:hover": { borderColor: "#b9b6ae", background: "#ffffff" },
      "&:focus-visible": FOCUS_RING,
    },
  },
}
