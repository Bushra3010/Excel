// Pure content helpers: types, front matter and markdown → page blocks.
// No file access here — see store.ts for reading and writing.
import { marked } from "marked";

export type Kv = { label: string; value: string };
export type Faq = { question: string; answer: string };

export type College = {
  slug: string;
  url?: string;
  listing_number: number;
  name: string;
  short_name: string | null;
  stream_key: "btech" | "mba" | "law";
  stream: string;
  stream_label: string;
  institution_type: string;
  campus_location: string;
  city_label: string;
  region: string;
  region_label: string;
  programme: string;
  fee_display: string;
  fee_basis: string;
  fee_label: string;
  annual_tuition_range_inr: { min: number; max: number } | null;
  fee_cycle: string;
  management_cap_range: string | null;
  admission_routes: string[];
  admission_route_raw: string;
  fields: Kv[];
  logo: string | null;
  featured_on_home: boolean;
  sponsored: boolean;
  /** The college's own banner photos (paths or URLs); stock photos are used when empty. */
  banners?: string[] | null;
  /** Real course / branch / fee rows; sample rows are shown when empty. */
  programmes?: import("./programmes").Programme[] | null;
  detail_page: {
    meta_title: string;
    meta_description: string;
    breadcrumb?: string[];
    eyebrow: string;
    h1: string;
    summary: string;
    admission_cycle: string;
    last_verified: string;
    quick_facts_heading: string;
    quick_facts: Kv[];
    quick_facts_notes: string[];
    cost_section_heading: string;
    cost_section_text: string[];
    cost_table: Record<string, string>[];
    placements_heading: string;
    placements_text: string[];
    sources_line: string;
    faq_heading: string;
    faqs: Faq[];
    enquiry_form?: unknown;
    links?: unknown;
  };
};

export type Block =
  | { type: "html"; html: string }
  | { type: "form" }
  | { type: "cards"; slugs: string[] };

export type PageDoc = {
  slug: string;
  route: string;
  title: string;
  description: string;
  hero: { eyebrow: string; h1: string; lead: string[]; meta: string };
  blocks: Block[];
};

/* ---------------- Front matter ---------------- */

export function parseFrontMatter(src: string) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  const data: Record<string, string> = {};
  if (!m) return { data, body: src };
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, "").replace(/\\"/g, '"');
  }
  return { data, body: src.slice(m[0].length).replace(/^\n/, "") };
}

export function serializeFrontMatter(data: Record<string, string>, body: string) {
  const lines = Object.entries(data)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}: "${String(v).replace(/"/g, '\\"').replace(/\n/g, " ")}"`);
  return `---\n${lines.join("\n")}\n---\n\n${body.trim()}\n`;
}

/* ---------------- Markdown → blocks ---------------- */

const FORM_MARK = "@@FORM@@";

/** Markers admins can type: [[form]] and [[college:slug]]. Plus render-time tidy-ups. */
function prepare(body: string): string {
  let text = body
    .replace(/^\[\[form\]\]\s*$/gm, FORM_MARK)
    .replace(/^\[\[college:([a-z0-9-]+)\]\]\s*$/gm, "@@CARD:$1@@");
  // FAQ: **Q: ...** + one answer paragraph -> collapsible. The answer ends at the
  // first blank line, so images, lists or text after it stay outside the accordion.
  text = text.replace(
    /^\*\*Q: (.+?)\*\*\n\n([^\n]+(?:\n[^\n]+)*)/gm,
    (_m, q: string, a: string) => `<details class="faq"><summary>${q}</summary>\n\n${a.trim()}\n\n</details>`,
  );
  // Numbered steps written as "1. 01\n text"
  text = text.replace(/^(\d+)\. (\d{2})\n (.+)$/gm, "$1. $3");
  return text.replace(/\n{3,}/g, "\n\n");
}

function extractHero(body: string) {
  const lines = body.split("\n");
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  const h1Idx = lines.findIndex((l) => l.startsWith("# "));
  if (h1Idx < 0) return { hero: { eyebrow: "", h1: "", lead: [] as string[], meta: "" }, rest: lines.slice(i).join("\n") };
  const eyebrow = lines.slice(i, h1Idx).map((l) => l.trim()).filter(Boolean).join(" ");
  const h1 = lines[h1Idx].slice(2).trim();
  const lead: string[] = [];
  let meta = "";
  let k = h1Idx + 1;
  while (k < lines.length) {
    const t = lines[k].trim();
    if (!t) { k++; continue; }
    if (/^[#!\-|[<@]/.test(t) || lead.length >= 2) break;
    if (/^Reviewed by|Last verified/.test(t)) meta = t;
    else lead.push(t);
    k++;
  }
  return { hero: { eyebrow, h1, lead, meta }, rest: lines.slice(k).join("\n") };
}

/** Editor view of a page body: the hero pieces as plain fields, plus the rest as markdown. */
export function splitBody(body: string) {
  const { hero, rest } = extractHero(body);
  return {
    eyebrow: hero.eyebrow,
    heading: hero.h1,
    intro: [...hero.lead, ...(hero.meta ? [hero.meta] : [])].join("\n\n"),
    content: rest.replace(/^\n+/, ""),
  };
}

export function joinBody(p: { eyebrow: string; heading: string; intro: string; content: string }) {
  const intro = p.intro
    .split(/\n\s*\n/)
    .map((x) => x.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean)
    .slice(0, 3);
  return [p.eyebrow.trim(), p.heading.trim() && `# ${p.heading.trim()}`, ...intro, p.content.trim()]
    .filter(Boolean)
    .join("\n\n");
}

marked.use({
  renderer: {
    table(token) {
      const header = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join("");
      const rows = token.rows
        .map((r) => `<tr>${r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join("")}</tr>`)
        .join("");
      return `<div class="table-wrap"><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      const ext = /^https?:/.test(href);
      return `<a href="${href}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>`;
    },
  },
});

export function markdownToHtml(md: string) {
  return marked.parse(md) as string;
}

export function inlineMarkdown(md: string) {
  return marked.parseInline(md) as string;
}

export function normalizeRoute(path: string) {
  const r = "/" + path.trim().replace(/^\/+|\/+$/g, "").replace(/^en(\/|$)/, "");
  return r === "/" ? "/" : r.replace(/\/{2,}/g, "/");
}

export function parsePage(slug: string, src: string): PageDoc {
  const { data, body } = parseFrontMatter(src);
  const { hero, rest } = extractHero(body);
  const blocks: Block[] = [];
  for (const part of prepare(rest).split(/((?:@@CARD:[^@]+@@\s*)+|@@FORM@@)/)) {
    if (!part) continue;
    if (part === FORM_MARK) blocks.push({ type: "form" });
    else if (part.startsWith("@@CARD:"))
      blocks.push({ type: "cards", slugs: [...part.matchAll(/@@CARD:([^@]+)@@/g)].map((m) => m[1]) });
    else if (part.trim()) blocks.push({ type: "html", html: markdownToHtml(part) });
  }
  return {
    slug,
    route: normalizeRoute(data.path || slug),
    title: (data.title || hero.h1).replace(/\s*\|\s*Excel Admission$/, ""),
    description: data.description || "",
    hero,
    blocks,
  };
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatINR(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}
