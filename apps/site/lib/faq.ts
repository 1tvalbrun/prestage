import { CONTACT_EMAIL } from "./seo";

// The FAQ: rendered by app/faq/page.tsx and turned into its FAQPage structured data, from this one list.
// A line break in an answer shows as one on the page.
export type FaqGroup = { label: string; items: { q: string; a: string }[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    label: "The experience",
    items: [
      { q: "Is it a real person?", a: "No. Every counterpart is an AI-generated character, not a real person or actor. It talks with you live, face to face, and it's built to feel real so the pressure does too." },
      { q: "What do I need?", a: "A microphone and a recent browser. A camera is optional." },
      { q: "How long is a session?", a: "Up to 5 minutes. A sales cold call is 2." },
      { q: "Which rooms can I practice?", a: "Job interviews, founder pitches, sales calls and audit prep." },
      {
        q: "Who can I practice with?",
        a: [
          "Interview: a recruiter, a hiring manager or someone who does the job.",
          "Founder: an investor, a customer or a technical expert.",
          "Sales: a buyer who read your proposal, or a cold call.",
          "Audit: a lead assessor.",
          "Each role has several counterparts, so you can practice with someone new.",
        ].join("\n"),
      },
    ],
  },
  {
    label: "Your materials",
    items: [
      { q: "What happens to my resume or deck?", a: "Your counterpart reads it to prepare and to cite its questions. We keep the text, not the file. Deleting the practice or your account deletes it. Your data is scoped to your account; other users cannot see it." },
      { q: "Can it be wrong?", a: "Yes. It's a practice simulation, not professional advice. What held up in the debrief quotes your own words, so you can check it yourself." },
    ],
  },
  {
    label: "Plans",
    items: [
      { q: "What does it cost?", a: "Prestage is invite-only and free while we test it." },
      { q: "Can my team use it?", a: `Reach out at ${CONTACT_EMAIL} and tell us what your team is preparing for.` },
    ],
  },
];

/** Copy still waiting on a decision is written in [brackets]; it stays out of the structured data. */
const hasPlaceholder = (text: string) => /\[[^\]]*\]/.test(text);

export function faqStructuredData(groups: FaqGroup[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups
      .flatMap((group) => group.items)
      .filter((item) => !hasPlaceholder(item.a))
      .map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  };
}
