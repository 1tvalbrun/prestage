import { SECURITY_EMAIL, SITE_URL } from "@/lib/seo";

// RFC 9116. Renew Expires before it passes (at most a year ahead is recommended).
const SECURITY_TXT = `Contact: mailto:${SECURITY_EMAIL}
Expires: 2027-12-09T00:00:00.000Z
Preferred-Languages: en
Canonical: ${SITE_URL}/.well-known/security.txt
`;

export const dynamic = "force-static";

export function GET() {
  return new Response(SECURITY_TXT, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
