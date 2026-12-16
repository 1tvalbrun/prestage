import type { Metadata } from "next";

export const SITE_URL = "https://prestageprep.ai";
export const CONTACT_EMAIL = "hello@prestageprep.ai";
export const SECURITY_EMAIL = "security@prestageprep.ai";
export const PRIVACY_EMAIL = "privacy@prestageprep.ai";
export const LEGAL_EMAIL = "legal@prestageprep.ai";

export const HOME_TITLE = "Prestage | Practice interviews, pitches and sales calls with AI";
export const HOME_DESCRIPTION =
  "Rehearse your next interview, investor pitch, sales call or audit with a live AI counterpart that has read your materials. Then get an honest debrief.";

// 1200×630, composed from the hero: the headline, Valeria with her hero crop, and the wordmark.
const OG_IMAGE = { url: "/images/og.jpg", width: 1200, height: 630, alt: "Prestage: What's the question you haven't prepared for?" };

/** A page's title, description, canonical URL, Open Graph and Twitter card. Next replaces nested
 *  fields like openGraph per page instead of merging them, so every page gets the full set. URLs
 *  are relative to metadataBase (the root layout). */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: "Prestage", locale: "en_US", title, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
  };
}

// Structured data (JSON-LD). The site's identity, referenced by @id from the other nodes.
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

export const HOME_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Prestage", url: `${SITE_URL}/`, logo: `${SITE_URL}/icon.png`, email: CONTACT_EMAIL },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "Prestage", url: `${SITE_URL}/`, publisher: { "@id": ORGANIZATION_ID } },
    {
      "@type": "SoftwareApplication",
      name: "Prestage",
      url: `${SITE_URL}/`,
      description: HOME_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      publisher: { "@id": ORGANIZATION_ID },
    },
  ],
};
