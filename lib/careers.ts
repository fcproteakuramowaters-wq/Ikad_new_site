// Open positions shown on /careers.
// To open or close a role, set `open` to true or false. To change pay or terms, edit the role here:
// the careers page, the application form and the email to the hiring team all read from this list.

export type Branch = "Victoria Island" | "Yaba";

export interface Job {
  slug: string;
  title: string;
  branch: Branch;
  open: boolean;
  /** Shown as written. Leave undefined to show "Discussed at interview". */
  pay?: string;
  schedule: string;
  summary: string;
  duties: string[];
  terms: string[];
}

export const BRANCH_ADDRESS: Record<Branch, string> = {
  "Victoria Island": "204B Etim Inyang Crescent, Victoria Island, Lagos",
  Yaba: "270 Borno Way, off Adekunle Street, Yaba, Lagos",
};

/** WhatsApp number applicants send their introduction video to (international format, digits only). */
export const HIRING_WHATSAPP = "2348101143167";

/** Applicants who cannot start within this many days are asked to apply again later. */
export const MAX_START_DAYS = 14;

const HOTEL_RULES = [
  "On your off week, you are not to come to the hotel",
  "No staff meal is provided",
  "No personal relationships with staff or guests",
];

export const JOBS: Job[] = [
  {
    slug: "front-desk-victoria-island",
    title: "Front Desk Officer",
    branch: "Victoria Island",
    open: true,
    pay: "₦70,000 gross per month, plus ₦10,000 paid on the 15th of every month",
    schedule: "1 week on, 1 week off",
    summary: "Welcome guests, handle check-in and check-out, take reservations and keep the front office running smoothly.",
    duties: [
      "Check guests in and out and manage room keys",
      "Answer calls and WhatsApp enquiries and take reservations",
      "Collect payments and keep accurate records",
      "Attend to guest requests at any time during your duty week",
    ],
    terms: [
      "During your duty week you stay at the hotel. You can rest from 12am but must attend to guests whenever needed",
      ...HOTEL_RULES,
    ],
  },
  {
    slug: "front-desk-yaba",
    title: "Front Desk Officer",
    branch: "Yaba",
    open: true,
    pay: "₦60,000 gross per month, plus ₦10,000 paid on the 15th of every month",
    schedule: "1 week on, 1 week off",
    summary: "Be the first face our Yaba guests meet: check-in, reservations, payments and guest care.",
    duties: [
      "Check guests in and out and manage room keys",
      "Answer calls and WhatsApp enquiries and take reservations",
      "Collect payments and keep accurate records",
      "Attend to guest requests at any time during your duty week",
    ],
    terms: [
      "You work straight through your duty week. You can rest from 12am but must attend to guests whenever needed",
      ...HOTEL_RULES,
    ],
  },
  {
    slug: "housekeeper-victoria-island",
    title: "Housekeeper",
    branch: "Victoria Island",
    open: true,
    pay: "₦60,000 gross per month, plus ₦10,000 paid on the 15th of every month",
    schedule: "1 week on, 1 week off",
    summary: "Keep our suites, corridors and public areas spotless and ready for every guest.",
    duties: [
      "Clean and prepare rooms to the hotel standard",
      "Change linen and restock room supplies",
      "Clean corridors, reception and public areas",
      "Report damage, missing items and maintenance issues",
    ],
    terms: HOTEL_RULES,
  },
  {
    slug: "housekeeper-yaba",
    title: "Housekeeper",
    branch: "Yaba",
    open: true,
    pay: "₦60,000 gross per month, plus ₦10,000 paid on the 15th of every month",
    schedule: "1 week on, 1 week off",
    summary: "Keep our Yaba rooms and public areas clean, fresh and guest-ready.",
    duties: [
      "Clean and prepare rooms to the hotel standard",
      "Change linen and restock room supplies",
      "Clean corridors, reception and public areas",
      "Report damage, missing items and maintenance issues",
    ],
    terms: HOTEL_RULES,
  },
  {
    slug: "security-yaba",
    title: "Security Officer",
    branch: "Yaba",
    open: true,
    pay: "₦100,000 gross per month",
    schedule: "2 days off per month, based on the duty roster approved by management",
    summary: "Protect our guests, staff and property, control access and run the generator when needed.",
    duties: [
      "Protect hotel property, facilities and equipment against theft, damage and unauthorised access",
      "Check staff and their belongings when entering or leaving the premises",
      "Control visitors and keep unauthorised persons out of restricted areas",
      "Operate and monitor the hotel generator as instructed",
      "Keep accurate occurrence records and daily handover reports",
    ],
    terms: [
      "You must report promptly for duty and may be required to work extra hours when operations demand it",
      "Any verified loss or damage caused by negligence or failure to follow security procedures will be investigated and handled according to company policy",
    ],
  },
  {
    slug: "cook-yaba",
    title: "Cook",
    branch: "Yaba",
    open: true,
    schedule: "Discussed at interview",
    summary: "Prepare Nigerian and continental dishes for our restaurant, room service and events.",
    duties: [
      "Prepare menu items to a consistent standard",
      "Keep the kitchen clean and follow food hygiene rules",
      "Manage kitchen stock and report shortages early",
      "Work with the restaurant and bar team during busy periods",
    ],
    terms: ["No personal relationships with staff or guests"],
  },
];

export const OPEN_JOBS = JOBS.filter((job) => job.open);

export const findJob = (slug: string | null | undefined) => OPEN_JOBS.find((job) => job.slug === slug);

export const START_OPTIONS = [
  { value: "immediately", label: "Immediately", days: 0 },
  { value: "within-1-week", label: "Within 1 week", days: 7 },
  { value: "within-2-weeks", label: "Within 2 weeks", days: 14 },
  { value: "later", label: "Later than 2 weeks", days: 999 },
] as const;

export type StartOption = (typeof START_OPTIONS)[number]["value"];

export const canStartInTime = (value: string) => {
  const option = START_OPTIONS.find((o) => o.value === value);
  return !!option && option.days <= MAX_START_DAYS;
};
