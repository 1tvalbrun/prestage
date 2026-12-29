import type { MetadataRoute } from "next";
import { LEGAL } from "@/lib/legal";
import { SITE_URL } from "@/lib/seo";

// When a page's content last changed. Update it with the content: a date that moves on every
// deploy tells search engines nothing.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: "2026-11-25" },
    { url: `${SITE_URL}/faq`, lastModified: "2026-11-25" },
    { url: `${SITE_URL}/privacy`, lastModified: LEGAL.privacyUpdated },
    { url: `${SITE_URL}/terms`, lastModified: LEGAL.termsUpdated },
  ];
}
