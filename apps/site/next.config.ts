import { createHash } from "node:crypto";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { INLINE_SCRIPTS } from "./lib/inline-scripts";

const hash = (script: string) => `'sha256-${createHash("sha256").update(script).digest("base64")}'`;

// Enforced: everything the pages load comes from this origin, and no one may frame the site.
// Scripts and style attributes also need 'unsafe-inline': the pages are static, and Next writes
// each page's data into it as inline scripts that change with every build, so only a per-request
// nonce (dynamic rendering) could allow them more narrowly; React renders style attributes.
const CSP_EXCEPT_SCRIPTS = [
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  "connect-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "media-src 'self'",
  "manifest-src 'self'",
  "style-src 'self' 'unsafe-inline'",
].join("; ");

// The strict script policy, reported but not enforced: our own inline scripts are allowed by hash,
// so the console lists only what enforcing it would break (Next's inline page data). Production
// only: the dev server's own scripts (and its eval) would fill the console.
const CSP_SCRIPTS_REPORT_ONLY = `script-src 'self' ${INLINE_SCRIPTS.map(hash).join(" ")}`;

export default function config(phase: string): NextConfig {
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  // The dev server also needs eval (React's debugging tools and hot reload).
  const scriptSrc = `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`;
  const securityHeaders = [
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Content-Security-Policy", value: `${scriptSrc}; ${CSP_EXCEPT_SCRIPTS}` },
    ...(dev ? [] : [{ key: "Content-Security-Policy-Report-Only", value: CSP_SCRIPTS_REPORT_ONLY }]),
  ];
  return {
    // The dev server serves its scripts only to its own host; this lets a phone on the local
    // network open it by the machine's address. The dev server only.
    allowedDevOrigins: ["192.168.*.*", "172.20.*.*"],
    async headers() {
      return [{ source: "/:path*", headers: securityHeaders }];
    },
  };
}
