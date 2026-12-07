// Site-wide settings. Defaults live here; the admin panel saves overrides to content/settings.json.

export type Settings = {
  name: string;
  tagline: string;
  description: string;
  whatsappNumber: string;
  whatsappMessage: string;
  phoneDisplay: string;
  phoneTel: string;
  email: string;
  hours: string;
  heroWords: string[];
  tickerItems: string[];
  footerNote: string;
};

export const defaultSettings: Settings = {
  name: "Excel Admission",
  tagline: "Find the college that fits your goals",
  description:
    "Explore colleges by course, budget and city. Independent admissions guidance for Engineering, MBA and Law in Bengaluru, Delhi NCR, Pune, Mumbai and Uttarakhand.",
  whatsappNumber: "919108496493",
  whatsappMessage: "Hi, I'd like help exploring college options.",
  phoneDisplay: "+91 91084 96493",
  phoneTel: "+919108496493",
  email: "exceladmissionservices@gmail.com",
  hours: "Mon–Sat, 9am–7pm IST",
  heroWords: ["goals", "budget", "city", "rank", "future"],
  tickerItems: [
    "2027 Admissions open · Engineering, MBA & Law",
    "Compare 81+ verified programmes with transparent tuition ranges",
    "JEE, COMEDK, CAT & CLAT routes explained",
    "Your first counselling conversation is free",
    "We never promise a seat — admission decisions stay with institutions",
  ],
  footerNote:
    "College information may change. Listed fees reflect previous-cycle (2026) benchmarks; confirm current 2027 fees, eligibility, deadlines and admission requirements with the institution before applying or paying.",
};

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export const primaryNav = [
  { label: "Explore Colleges", href: "/colleges" },
  { label: "Admissions", href: "/admissions" },
  { label: "Fees Guide", href: "/college-fees-guide" },
  { label: "Compare", href: "/compare-colleges" },
  { label: "About", href: "/about" },
];

export const secondaryNav = [
  { label: "Engineering", href: "/engineering-colleges" },
  { label: "BBA / MBA / PGDM", href: "/mba-colleges" },
  { label: "Law & NLUs", href: "/law-colleges" },
  { label: "Bengaluru", href: "/colleges-in-bangalore" },
  { label: "Delhi NCR", href: "/colleges-in-delhi-ncr" },
  { label: "Uttarakhand", href: "/colleges-in-uttarakhand" },
  { label: "Score Guide", href: "/admissions/score-guide" },
  { label: "Get Guidance", href: "/guidance" },
];

export const footerColumns = [
  {
    title: "Explore",
    links: [
      { label: "All colleges", href: "/colleges" },
      { label: "Engineering colleges", href: "/engineering-colleges" },
      { label: "Engineering in Bengaluru", href: "/engineering-colleges-in-bangalore" },
      { label: "BBA, MBA & PGDM colleges", href: "/mba-colleges" },
      { label: "Law colleges & NLUs", href: "/law-colleges" },
      { label: "Compare colleges", href: "/compare-colleges" },
    ],
  },
  {
    title: "Locations",
    links: [
      { label: "Bengaluru", href: "/colleges-in-bangalore" },
      { label: "Delhi NCR", href: "/colleges-in-delhi-ncr" },
      { label: "Uttarakhand", href: "/colleges-in-uttarakhand" },
    ],
  },
  {
    title: "Guidance",
    links: [
      { label: "Get guidance", href: "/guidance" },
      { label: "Admissions guide", href: "/admissions" },
      { label: "Score & cutoff guide", href: "/admissions/score-guide" },
      { label: "How counselling works", href: "/admissions/process" },
      { label: "Counselling", href: "/admissions/counselling" },
      { label: "Student & parent stories", href: "/admissions/stories" },
      { label: "College fees guide", href: "/college-fees-guide" },
    ],
  },
  {
    title: "Information",
    links: [
      { label: "About & methodology", href: "/about" },
      { label: "Privacy notice", href: "/privacy" },
      { label: "Terms of use", href: "/terms" },
      { label: "Sponsored policy", href: "/disclosures" },
    ],
  },
];



