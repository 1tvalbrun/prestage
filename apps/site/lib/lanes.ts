import { AUDIT_PORTRAIT, FOUNDER_PORTRAIT, HERO_PORTRAIT, SALES_PORTRAIT, type Portrait } from "./portraits";

export type LaneId = 0 | 1 | 2 | 3;

export type Lane = {
  /** Tab and picker-card title */
  title: string;
  /** The ?room= value the app's sign-up receives once this room is picked */
  slug: "interview" | "founder" | "sales" | "audit";
  /** Completes "Start practicing for …" */
  ctaFor: string;
  counterpart: { name: string; role: string; portrait: Portrait };
  /** Small label above the question, e.g. "Hiring manager · read your resume" */
  readLine: string;
  /** Picker-card caption, e.g. "Hiring manager · reads your resume" */
  cardCaption: string;
  /** The same in one short line, for the portrait picker */
  shortCardCaption: string;
  question: string;
  doc: {
    label: string;
    title: string;
    /** Six lines; the third is the one the question cites */
    lines: readonly [string, string, string, string, string, string];
  };
};

export const LANES: readonly [Lane, Lane, Lane, Lane] = [
  {
    title: "Interview",
    slug: "interview",
    ctaFor: "interviews",
    counterpart: { name: "Valeria Castillo", role: "Hiring manager", portrait: HERO_PORTRAIT },
    readLine: "Hiring manager · read your resume",
    cardCaption: "Hiring manager · reads your resume",
    shortCardCaption: "Reads your resume",
    question: "You've run over 40 experiments. Which one changed your mind the most?",
    doc: {
      label: "Resume",
      title: "Jordan Ellis · Product Analyst",
      lines: [
        "Senior Product Analyst · Kestrel Apps, 2022 – Present",
        "30% increase in 90-day retention after rebuilding onboarding",
        "Ran 40+ onboarding and pricing experiments",
        "Owned weekly retention and activation reporting",
        "Product Analyst · Halden Health, 2019 – 2022",
        "Built the appointment funnel model used in planning",
      ],
    },
  },
  {
    title: "Founder",
    slug: "founder",
    ctaFor: "founder pitches",
    counterpart: { name: "Daniel Osei", role: "Investor", portrait: FOUNDER_PORTRAIT },
    readLine: "Investor · read your deck",
    cardCaption: "Investor · reads your deck",
    shortCardCaption: "Reads your deck",
    question: "Your model reaches break-even in month 14. Walk me through what gets you there.",
    doc: {
      label: "Pitch deck · Slide 9",
      title: "Tidewell · Seed round",
      lines: [
        "Revenue model: $49 per clinic seat, billed monthly",
        "Year 1 target: 120 clinics at 85% gross margin",
        "Break-even in month 14 at 410 paying clinics",
        "Use of funds: 60% product, 25% sales, 15% ops",
        "Raising $1.5M on a SAFE",
        "Runway: 22 months at planned hiring",
      ],
    },
  },
  {
    title: "Sales",
    slug: "sales",
    ctaFor: "sales calls",
    counterpart: { name: "Cole Merritt", role: "Buyer", portrait: SALES_PORTRAIT },
    readLine: "Buyer · read your proposal",
    cardCaption: "Buyer · reads your proposal",
    shortCardCaption: "Reads your proposal",
    question: "You're proposing a 60-day pilot. What would we need to see by day 30?",
    doc: {
      label: "Proposal",
      title: "Ridgeline · Pilot for Northside PT",
      lines: [
        "Scope: online booking, reminders and digital intake",
        "Three locations, 14 front-desk staff",
        "60-day paid pilot at the busiest location",
        "Success measures: no-show rate and check-in time",
        "Pilot fee credited toward the annual plan",
        "Kickoff within two weeks of signature",
      ],
    },
  },
  {
    title: "Audit",
    slug: "audit",
    ctaFor: "audit prep",
    counterpart: { name: "Priya Nair", role: "Assessor", portrait: AUDIT_PORTRAIT },
    readLine: "Assessor · read your policy",
    cardCaption: "Assessor · reads your policy",
    shortCardCaption: "Reads your policy",
    question: "Your policy says quarterly access reviews. Can you walk me through the last one?",
    doc: {
      label: "Access control policy · §4.2",
      title: "Acme Cloud · ISMS",
      lines: [
        "Access is granted on a least-privilege basis",
        "Requests need manager approval in the ticketing system",
        "Access reviews are performed quarterly by system owners",
        "Terminated users are removed within 24 hours",
        "Exceptions are logged and reviewed by Security",
        "Policy owner: Head of IT · reviewed annually",
      ],
    },
  },
];

export const INTERVIEW = LANES[0];
