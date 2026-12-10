import { CONTACT_EMAIL } from "./seo";

// The FAQ: rendered by app/faq/page.tsx and turned into its FAQPage structured data, from this one list.
export type FaqGroup = { label: string; items: { q: string; a: string }[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    label: "The experience",
    items: [
      { q: "Is it a real person?", a: "No. Every counterpart is an AI-generated character, not a real person or actor. It talks with you live, face to face, and it's built to feel real so the pressure does too." },
      { q: "What do I need?", a: "A computer with a camera and a microphone, and a recent browser. [Confirm supported browsers and devices before launch.]" },
      { q: "How long is a session?", a: "[Session length by plan. Confirm before launch.]" },
      { q: "Which rooms can I practice?", a: "Job interviews, founder pitches, sales calls and audit prep." },
    ],
  },
  {
    label: "Your materials",
    items: [
      { q: "What happens to my resume or deck?", a: "Your counterpart reads it to prepare and to cite its questions. [How it's stored, who can see it, and how to delete it. Confirm before launch.]" },
      { q: "Can it be wrong?", a: "Yes. It's a practice simulation, not professional advice. Every point in the debrief shows the words or materials it came from, so you can check it yourself." },
    ],
  },
  {
    label: "Plans",
    items: [
      { q: "What does it cost?", a: "Start free. Paid plans are for when you want more sessions. [Final pricing at launch.]" },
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
