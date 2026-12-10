import { CONTACT_EMAIL, PRIVACY_EMAIL } from "./seo";

/** Who the policies name and how to reach them. When the company incorporates or a policy
 *  changes, this is the file to edit: the entity, the contacts and each page's "Last updated". */
export const LEGAL = {
  entity: "Mayday Media LLC",
  privacyEmail: PRIVACY_EMAIL,
  termsEmail: CONTACT_EMAIL,
  privacyUpdated: "2026-12-09",
  termsUpdated: "2026-12-09",
} as const;
