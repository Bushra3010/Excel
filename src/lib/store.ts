import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { parsePage, serializeFrontMatter, type College, type PageDoc } from "./content";
import { defaultSettings, type Settings } from "./site";
import { db, eq, storage } from "./supabase";

/**
 * Data access for everything the admin panel edits, stored in Supabase
 * (tables: colleges, pages, settings, enquiries; storage bucket: uploads).
 * All public reads are cached under the "content" tag; every write calls
 * updateTag("content") (in the server actions) so the site refreshes at once.
 * supabase/schema.sql creates the tables; scripts/seed-supabase.mjs copies
 * the starter content from content/ into them.
 */

const ROOT = process.cwd();
export const CONTENT_TAG = "content";

type CollegeRow = { slug: string; listing_number: number; data: College };
type PageRow = { slug: string; path: string; title: string; description: string; body: string };

const toRaw = (r: PageRow): RawPage => ({
  slug: r.slug,
  meta: { slug: r.slug, path: r.path, title: r.title, description: r.description },
  body: r.body,
});

/* ================= Cached public reads ================= */

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const rows = await db.select<{ data: Partial<Settings> }>("settings", { select: "data", id: eq(1) });
  return { ...defaultSettings, ...(rows[0]?.data ?? {}) };
}

export async function getColleges(): Promise<College[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return readCollegesRaw();
}

export async function getCollege(slug: string): Promise<College | undefined> {
  return (await getColleges()).find((c) => c.slug === slug);
}

export async function listPages(): Promise<PageDoc[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const pages = await readPagesRaw();
  return pages.map((p) => parsePage(p.slug, serializeFrontMatter(p.meta, p.body)));
}

export async function getPageByRoute(route: string) {
  return (await listPages()).find((p) => p.route === route);
}

export async function getPageByFile(slug: string) {
  return (await listPages()).find((p) => p.slug === slug);
}

/* ================= Admin reads & writes (uncached) ================= */

export async function readCollegesRaw() {
  const rows = await db.select<CollegeRow>("colleges", { select: "data", order: "listing_number.asc,slug.asc" });
  return rows.map((r) => r.data);
}

const safeCollegeSlug = (s: string) => {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error("The college URL can only use lowercase letters, numbers and dashes.");
  return s;
};

export async function saveCollege(college: College, originalSlug?: string) {
  const slug = safeCollegeSlug(college.slug);
  const row: CollegeRow = { slug, listing_number: college.listing_number || 0, data: college };
  if (!originalSlug || originalSlug === slug) {
    if (!originalSlug && (await db.select("colleges", { select: "slug", slug: eq(slug) })).length)
      throw new Error(`Another college already uses the URL "${slug}".`);
    await db.upsert("colleges", row);
    return;
  }
  // Renamed: the new URL must be free, then swap the rows.
  if ((await db.select("colleges", { select: "slug", slug: eq(slug) })).length)
    throw new Error(`Another college already uses the URL "${slug}".`);
  await db.insert("colleges", row);
  await db.remove("colleges", { slug: eq(safeCollegeSlug(originalSlug)) });
}

export async function deleteCollege(slug: string) {
  await db.remove("colleges", { slug: eq(safeCollegeSlug(slug)) });
}

export type RawPage = { slug: string; meta: Record<string, string>; body: string };

const safeSlug = (s: string) => {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error("Invalid page id");
  return s;
};

export async function readPagesRaw(): Promise<RawPage[]> {
  const rows = await db.select<PageRow>("pages", { select: "slug,path,title,description,body", order: "slug.asc" });
  return rows.map(toRaw);
}

export async function readPageRaw(slug: string): Promise<RawPage | null> {
  const rows = await db.select<PageRow>("pages", { select: "slug,path,title,description,body", slug: eq(safeSlug(slug)) });
  return rows[0] ? toRaw(rows[0]) : null;
}

export async function savePage(slug: string, meta: Record<string, string>, body: string) {
  await db.upsert<PageRow & { updated_at: string }>("pages", {
    slug: safeSlug(slug),
    path: meta.path || `/${slug}`,
    title: meta.title ?? "",
    description: meta.description ?? "",
    body: body.trim() + "\n",
    updated_at: new Date().toISOString(),
  });
}

export async function deletePage(slug: string) {
  await db.remove("pages", { slug: eq(safeSlug(slug)) });
}

export async function saveSettings(s: Settings) {
  await db.upsert("settings", { id: 1, data: s, updated_at: new Date().toISOString() });
}

/* ================= Enquiries (lead form) ================= */

export type Enquiry = {
  id: string;
  createdAt: string;
  status: "new" | "contacted" | "closed";
  name: string;
  phone: string;
  city?: string;
  stage?: string;
  course: string;
  locations: string[];
  budget: string;
  college?: string;
  page?: string;
  notes?: string;
};

type EnquiryRow = Omit<Enquiry, "createdAt" | "city" | "stage" | "college" | "page" | "notes"> & {
  created_at: string;
  city: string | null;
  stage: string | null;
  college: string | null;
  page: string | null;
  notes: string | null;
};

const fromRow = ({ created_at, city, stage, college, page, notes, ...r }: EnquiryRow): Enquiry => ({
  ...r,
  createdAt: created_at,
  ...(city ? { city } : {}),
  ...(stage ? { stage } : {}),
  ...(college ? { college } : {}),
  ...(page ? { page } : {}),
  ...(notes ? { notes } : {}),
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listEnquiries() {
  const rows = await db.select<EnquiryRow>("enquiries", { select: "*", order: "created_at.desc" });
  return rows.map(fromRow);
}

export async function addEnquiry(e: Omit<Enquiry, "id" | "createdAt" | "status">) {
  const row = await db.insert("enquiries", {
    name: e.name,
    phone: e.phone,
    city: e.city ?? null,
    stage: e.stage ?? null,
    course: e.course,
    locations: e.locations,
    budget: e.budget,
    college: e.college ?? null,
    page: e.page ?? null,
  });
  return fromRow(row as unknown as EnquiryRow);
}

export async function updateEnquiry(id: string, patch: Partial<Pick<Enquiry, "status" | "notes">>) {
  if (!UUID.test(id) || !Object.keys(patch).length) return;
  await db.update("enquiries", { id: eq(id) }, patch);
}

export async function deleteEnquiry(id: string) {
  if (!UUID.test(id)) return;
  await db.remove("enquiries", { id: eq(id) });
}

/* ================= Media uploads ================= */

export const IMAGE_TYPES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function saveUpload(file: File) {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Only PNG, JPG, WebP, GIF or SVG images can be uploaded.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Images must be 5 MB or smaller.");
  const base = path.basename(file.name, path.extname(file.name)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "image";
  const name = `${base}-${crypto.randomBytes(3).toString("hex")}${ext}`;
  await storage.put(name, await file.arrayBuffer(), file.type);
  return `/uploads/${name}`;
}

export async function listUploads() {
  const items = await storage.list();
  return items.map((i) => ({ name: i.name, url: `/uploads/${i.name}`, size: i.size, modified: i.created }));
}

export async function deleteUpload(name: string) {
  await storage.remove(path.basename(name));
}

/** Images shipped with the site (crawled college logos and photos), for the media picker. */
export async function listBuiltInImages() {
  const dir = path.join(ROOT, "public", "images");
  const out: string[] = [];
  async function walk(d: string, prefix: string) {
    for (const e of await fs.readdir(d, { withFileTypes: true })) {
      if (e.isDirectory()) await walk(path.join(d, e.name), `${prefix}${e.name}/`);
      else out.push(`/images/${prefix}${e.name}`);
    }
  }
  try {
    await walk(dir, "");
  } catch {}
  return out;
}
