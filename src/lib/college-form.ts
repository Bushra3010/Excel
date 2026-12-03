// Turns the admin college form into a full College record (and back).
// Anything left blank is filled with the same wording the crawled profiles use.
import { slugify, type College, type Faq, type Kv } from "./content";

export const STREAMS = {
  btech: { stream: "engineering", stream_label: "Engineering (B.Tech / B.E.)", institution_type: "B.Tech" },
  mba: { stream: "management", stream_label: "Management (MBA / PGDM)", institution_type: "BBA / MBA / PGDM" },
  law: { stream: "law", stream_label: "Law (BA LLB / BBA LLB / LLB)", institution_type: "Law" },
} as const;

export const STREAM_OPTIONS = [
  { value: "btech", label: "Engineering (B.Tech)" },
  { value: "mba", label: "Management (BBA / MBA / PGDM)" },
  { value: "law", label: "Law" },
] as const;

export const DEFAULT_HEADINGS = {
  quick_facts_heading: "Quick facts at a glance",
  cost_section_heading: "Understand the course, and the cost",
  placements_heading: "Read placement figures in context",
  faq_heading: "Frequently asked questions",
};

const DEFAULT_COST_TEXT = [
  "Published tuition and other charges are shown separately. Hostel, mess and living costs are not included.",
  "Always confirm details with the institution before paying any fee.",
];
const DEFAULT_PLACEMENTS = [
  "We only show placement figures with their reporting year, programme, number of students eligible and whether the figure is a median or an average. Verified placement data for this profile is not yet available. Ask a counsellor for the institution’s latest official report.",
];

/** Everything the form edits, as plain strings/arrays. */
export type CollegeFormValues = {
  name: string;
  short_name: string;
  slug: string;
  listing_number: string;
  stream_key: "btech" | "mba" | "law";
  campus_location: string;
  city_label: string;
  region_label: string;
  programme: string;
  logo: string;
  featured_on_home: boolean;
  sponsored: boolean;
  fee_display: string;
  fee_basis: string;
  fee_min: string;
  fee_max: string;
  fee_cycle: string;
  management_cap_range: string;
  admission_routes: string;
  meta_title: string;
  meta_description: string;
  eyebrow: string;
  summary: string;
  admission_cycle: string;
  last_verified: string;
  quick_facts_heading: string;
  quick_facts: Kv[];
  quick_facts_notes: string;
  cost_section_heading: string;
  cost_section_text: string;
  cost_table: string;
  placements_heading: string;
  placements_text: string;
  sources_line: string;
  faq_heading: string;
  faqs: Faq[];
};

const paras = (s: string) => s.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
const joinParas = (a: string[] = []) => a.join("\n\n");

function tableToText(rows: Record<string, string>[] = []) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  return [cols.join(" | "), ...rows.map((r) => cols.map((c) => r[c] ?? "").join(" | "))].join("\n");
}

function textToTable(text: string) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const cols = lines[0].split("|").map((c) => c.trim());
  return lines.slice(1).map((l) => {
    const cells = l.split("|").map((c) => c.trim());
    return Object.fromEntries(cols.map((c, i) => [c, cells[i] ?? ""]));
  });
}

export function lastVerifiedNow() {
  return new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export function emptyForm(nextListing: number): CollegeFormValues {
  return {
    name: "",
    short_name: "",
    slug: "",
    listing_number: String(nextListing),
    stream_key: "btech",
    campus_location: "",
    city_label: "",
    region_label: "",
    programme: "",
    logo: "",
    featured_on_home: false,
    sponsored: false,
    fee_display: "",
    fee_basis: "year",
    fee_min: "",
    fee_max: "",
    fee_cycle: "previous-cycle (2026) benchmark; 2027 fees not yet announced",
    management_cap_range: "",
    admission_routes: "",
    meta_title: "",
    meta_description: "",
    eyebrow: "",
    summary: "",
    admission_cycle: "2027 admission cycle",
    last_verified: "",
    quick_facts_heading: DEFAULT_HEADINGS.quick_facts_heading,
    quick_facts: [],
    quick_facts_notes: "",
    cost_section_heading: DEFAULT_HEADINGS.cost_section_heading,
    cost_section_text: joinParas(DEFAULT_COST_TEXT),
    cost_table: "",
    placements_heading: DEFAULT_HEADINGS.placements_heading,
    placements_text: joinParas(DEFAULT_PLACEMENTS),
    sources_line: "",
    faq_heading: DEFAULT_HEADINGS.faq_heading,
    faqs: [],
  };
}

export function toForm(c: College): CollegeFormValues {
  const d = c.detail_page;
  return {
    name: c.name,
    short_name: c.short_name ?? "",
    slug: c.slug,
    listing_number: String(c.listing_number),
    stream_key: c.stream_key,
    campus_location: c.campus_location,
    city_label: c.city_label,
    region_label: c.region_label,
    programme: c.programme,
    logo: c.logo ?? "",
    featured_on_home: c.featured_on_home,
    sponsored: c.sponsored,
    fee_display: c.fee_display,
    fee_basis: c.fee_basis,
    fee_min: c.annual_tuition_range_inr ? String(c.annual_tuition_range_inr.min) : "",
    fee_max: c.annual_tuition_range_inr ? String(c.annual_tuition_range_inr.max) : "",
    fee_cycle: c.fee_cycle,
    management_cap_range: c.management_cap_range ?? "",
    admission_routes: c.admission_routes.join(", "),
    meta_title: d.meta_title.replace(/\s*\|\s*Excel Admission$/, ""),
    meta_description: d.meta_description,
    eyebrow: d.eyebrow,
    summary: d.summary,
    admission_cycle: d.admission_cycle,
    last_verified: d.last_verified,
    quick_facts_heading: d.quick_facts_heading,
    quick_facts: d.quick_facts,
    quick_facts_notes: joinParas(d.quick_facts_notes),
    cost_section_heading: d.cost_section_heading,
    cost_section_text: joinParas(d.cost_section_text),
    cost_table: tableToText(d.cost_table),
    placements_heading: d.placements_heading,
    placements_text: joinParas(d.placements_text),
    sources_line: d.sources_line,
    faq_heading: d.faq_heading,
    faqs: d.faqs,
  };
}

const num = (s: string) => {
  const n = Number(String(s).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
};

export function fromForm(v: CollegeFormValues, existing?: College): College {
  const name = v.name.trim();
  if (!name) throw new Error("College name is required.");
  const stream = STREAMS[v.stream_key] ?? STREAMS.btech;
  const slug = slugify(v.slug || `${v.stream_key}-${name}`);
  if (!slug) throw new Error("The URL (slug) can only use letters, numbers and dashes.");
  const city = v.city_label.trim() || v.campus_location.split(",")[0].trim();
  const regionLabel = v.region_label.trim() || city;
  const routes = v.admission_routes.split(/[,/]/).map((r) => r.trim()).filter(Boolean);
  const routeRaw = routes.join(" / ");
  const programme = v.programme.trim() || stream.institution_type;
  const feeDisplay = v.fee_display.trim();
  const feeBasis = v.fee_basis.trim() || "year";
  const feeLabel = feeDisplay ? `${feeDisplay} / ${feeBasis}` : "Fee on request";
  const min = num(v.fee_min) ?? num(feeDisplay);
  const max = num(v.fee_max) ?? min;

  const fields: Kv[] = [
    { label: "Campus / Location", value: v.campus_location.trim() },
    { label: "City", value: city },
    { label: feeBasis === "year" ? "Annual fee" : "Programme fee", value: feeDisplay || "On request" },
    { label: "Admission route", value: routeRaw || "Direct" },
  ].filter((f) => f.value);

  const quickFacts = v.quick_facts.filter((f) => f.label.trim() && f.value.trim());
  const faqs = v.faqs.filter((f) => f.question.trim() && f.answer.trim());
  const metaTitle = v.meta_title.trim() || `${name} — Fees, Routes & 2027 Admissions`;

  return {
    ...(existing ?? {}),
    slug,
    url: `/colleges/${slug}`,
    listing_number: num(v.listing_number) ?? existing?.listing_number ?? 999,
    name,
    short_name: v.short_name.trim() || null,
    stream_key: v.stream_key,
    ...stream,
    campus_location: v.campus_location.trim(),
    city_label: city,
    region: slugify(regionLabel),
    region_label: regionLabel,
    programme,
    fee_display: feeDisplay,
    fee_basis: feeBasis,
    fee_label: feeLabel,
    annual_tuition_range_inr: min ? { min, max: max ?? min } : null,
    fee_cycle: v.fee_cycle.trim(),
    management_cap_range: v.management_cap_range.trim() || null,
    admission_routes: routes,
    admission_route_raw: routeRaw,
    fields,
    logo: v.logo.trim() || null,
    featured_on_home: !!v.featured_on_home,
    sponsored: !!v.sponsored,
    detail_page: {
      ...(existing?.detail_page ?? {}),
      meta_title: `${metaTitle} | Excel Admission`,
      meta_description:
        v.meta_description.trim() ||
        `Explore ${name} in ${city}: ${programme} fee (${feeLabel}), admission routes (${routeRaw || "Direct"}), and 2027 guidance.`,
      breadcrumb: ["Home", "All colleges", name],
      eyebrow: v.eyebrow.trim() || `${stream.institution_type} · ${city}`,
      h1: name,
      summary:
        v.summary.trim() ||
        `${name} is a listed ${stream.institution_type} institution located at ${v.campus_location.trim() || city}. For 2027 shortlisting, indicative fees stand at ${feeLabel}${routeRaw ? ` through ${routeRaw} admission routes` : ""}.`,
      admission_cycle: v.admission_cycle.trim() || "2027 admission cycle",
      last_verified: v.last_verified.trim() || lastVerifiedNow(),
      quick_facts_heading: v.quick_facts_heading.trim() || DEFAULT_HEADINGS.quick_facts_heading,
      quick_facts: quickFacts.length ? quickFacts : fields,
      quick_facts_notes: paras(v.quick_facts_notes),
      cost_section_heading: v.cost_section_heading.trim() || DEFAULT_HEADINGS.cost_section_heading,
      cost_section_text: paras(v.cost_section_text),
      cost_table: v.cost_table.trim()
        ? textToTable(v.cost_table)
        : [{ Programme: programme, "Published tuition": feeLabel, "Other published charges": "Hostel, mess & refundable deposits billed separately" }],
      placements_heading: v.placements_heading.trim() || DEFAULT_HEADINGS.placements_heading,
      placements_text: paras(v.placements_text),
      sources_line: v.sources_line.trim(),
      faq_heading: v.faq_heading.trim() || DEFAULT_HEADINGS.faq_heading,
      faqs,
    },
  };
}
