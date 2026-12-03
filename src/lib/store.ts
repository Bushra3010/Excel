import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { parseFrontMatter, parsePage, serializeFrontMatter, type College, type PageDoc } from "./content";
import { defaultSettings, type Settings } from "./site";

/**
 * File-based storage for everything the admin panel edits.
 * All public reads are cached under the "content" tag; every write calls
 * updateTag("content") (in the server actions) so the site refreshes at once.
 * To move to a database later, only this file needs to change.
 */

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, "content");
const PAGES = path.join(CONTENT, "pages");
const COLLEGES_FILE = path.join(CONTENT, "colleges.json");
const SETTINGS_FILE = path.join(CONTENT, "settings.json");
const ENQUIRIES_FILE = path.join(ROOT, "storage", "enquiries.json");
export const UPLOADS_DIR = path.join(ROOT, "storage", "uploads");

export const CONTENT_TAG = "content";

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw e;
  }
}

/** Write via a temp file + rename so a crash never leaves half a file. */
async function writeAtomic(file: string, data: string) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmp, data, "utf8");
  await fs.rename(tmp, file);
}

const writeJson = (file: string, value: unknown) => writeAtomic(file, JSON.stringify(value, null, 2) + "\n");

/* ================= Cached public reads ================= */

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const saved = await readJson<Partial<Settings>>(SETTINGS_FILE, {});
  return { ...defaultSettings, ...saved };
}

export async function getColleges(): Promise<College[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const list = await readJson<College[]>(COLLEGES_FILE, []);
  return [...list].sort((a, b) => a.listing_number - b.listing_number);
}

export async function getCollege(slug: string): Promise<College | undefined> {
  return (await getColleges()).find((c) => c.slug === slug);
}

export async function listPages(): Promise<PageDoc[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const files = (await fs.readdir(PAGES)).filter((f) => f.endsWith(".md")).sort();
  return Promise.all(
    files.map(async (f) => parsePage(f.replace(/\.md$/, ""), await fs.readFile(path.join(PAGES, f), "utf8"))),
  );
}

export async function getPageByRoute(route: string) {
  return (await listPages()).find((p) => p.route === route);
}

export async function getPageByFile(slug: string) {
  return (await listPages()).find((p) => p.slug === slug);
}

/* ================= Admin reads & writes (uncached) ================= */

export async function readCollegesRaw() {
  return readJson<College[]>(COLLEGES_FILE, []);
}

export async function saveCollege(college: College, originalSlug?: string) {
  const list = await readCollegesRaw();
  const key = originalSlug ?? college.slug;
  const idx = list.findIndex((c) => c.slug === key);
  if (list.some((c, i) => c.slug === college.slug && i !== idx)) {
    throw new Error(`Another college already uses the URL "${college.slug}".`);
  }
  if (idx >= 0) list[idx] = college;
  else list.push(college);
  await writeJson(COLLEGES_FILE, list);
}

export async function deleteCollege(slug: string) {
  const list = await readCollegesRaw();
  await writeJson(COLLEGES_FILE, list.filter((c) => c.slug !== slug));
}

export type RawPage = { slug: string; meta: Record<string, string>; body: string };

const safeSlug = (s: string) => {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s)) throw new Error("Invalid page id");
  return s;
};

export async function readPagesRaw(): Promise<RawPage[]> {
  const files = (await fs.readdir(PAGES)).filter((f) => f.endsWith(".md")).sort();
  return Promise.all(files.map((f) => readPageRaw(f.replace(/\.md$/, "")) as Promise<RawPage>));
}

export async function readPageRaw(slug: string): Promise<RawPage | null> {
  try {
    const src = await fs.readFile(path.join(PAGES, `${safeSlug(slug)}.md`), "utf8");
    const { data, body } = parseFrontMatter(src);
    return { slug, meta: data, body };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export async function savePage(slug: string, meta: Record<string, string>, body: string) {
  await writeAtomic(path.join(PAGES, `${safeSlug(slug)}.md`), serializeFrontMatter({ slug, ...meta }, body));
}

export async function deletePage(slug: string) {
  await fs.unlink(path.join(PAGES, `${safeSlug(slug)}.md`));
}

export async function saveSettings(s: Settings) {
  await writeJson(SETTINGS_FILE, s);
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

export async function listEnquiries() {
  const list = await readJson<Enquiry[]>(ENQUIRIES_FILE, []);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function addEnquiry(e: Omit<Enquiry, "id" | "createdAt" | "status">) {
  const list = await readJson<Enquiry[]>(ENQUIRIES_FILE, []);
  const item: Enquiry = { ...e, id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "new" };
  list.push(item);
  await writeJson(ENQUIRIES_FILE, list);
  return item;
}

export async function updateEnquiry(id: string, patch: Partial<Pick<Enquiry, "status" | "notes">>) {
  const list = await readJson<Enquiry[]>(ENQUIRIES_FILE, []);
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return;
  list[i] = { ...list[i], ...patch };
  await writeJson(ENQUIRIES_FILE, list);
}

export async function deleteEnquiry(id: string) {
  const list = await readJson<Enquiry[]>(ENQUIRIES_FILE, []);
  await writeJson(ENQUIRIES_FILE, list.filter((x) => x.id !== id));
}

/* ================= Media uploads ================= */

const IMAGE_TYPES: Record<string, string> = {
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
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

export async function listUploads() {
  try {
    const files = await fs.readdir(UPLOADS_DIR);
    const items = await Promise.all(
      files.map(async (f) => ({ name: f, stat: await fs.stat(path.join(UPLOADS_DIR, f)) })),
    );
    return items
      .filter((i) => i.stat.isFile() && !i.name.startsWith("."))
      .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs)
      .map((i) => ({ name: i.name, url: `/uploads/${i.name}`, size: i.stat.size, modified: i.stat.mtime.toISOString() }));
  } catch {
    return [];
  }
}

export async function deleteUpload(name: string) {
  const clean = path.basename(name);
  await fs.unlink(path.join(UPLOADS_DIR, clean));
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
