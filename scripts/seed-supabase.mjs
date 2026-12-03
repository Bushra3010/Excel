// Copies the starter content (content/ folder) and any local admin data
// (storage/ folder) into Supabase. Run supabase/schema.sql first, then:
//
//   node --env-file=.env.local scripts/seed-supabase.mjs
//
// Safe to re-run: rows are upserted by their id, existing images are skipped.
// Add --force to overwrite pages, colleges and settings already in Supabase
// (otherwise only rows that don't exist yet are added).

import fs from "node:fs/promises";
import path from "node:path";

const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}
const force = process.argv.includes("--force");
const auth = key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
const ROOT = process.cwd();

async function upsert(table, rows) {
  if (!rows.length) return;
  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      ...auth,
      "Content-Type": "application/json",
      Prefer: `resolution=${force ? "merge" : "ignore"}-duplicates,return=minimal`,
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`);
  console.log(`${table}: ${rows.length} row(s) ${force ? "written" : "added where missing"}`);
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return fallback;
    throw e;
  }
}

function parseFrontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  const data = {};
  if (!m) return { data, body: src };
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, "").replace(/\\"/g, '"');
  }
  return { data, body: src.slice(m[0].length).replace(/^\n/, "") };
}

const normalizeRoute = (p) => {
  const r = "/" + p.trim().replace(/^\/+|\/+$/g, "").replace(/^en(\/|$)/, "");
  return r === "/" ? "/" : r.replace(/\/{2,}/g, "/");
};

// Colleges
const colleges = await readJson(path.join(ROOT, "content", "colleges.json"), []);
await upsert("colleges", colleges.map((c) => ({ slug: c.slug, listing_number: c.listing_number || 0, data: c })));

// Pages
const dir = path.join(ROOT, "content", "pages");
const pages = [];
for (const f of (await fs.readdir(dir)).filter((f) => f.endsWith(".md")).sort()) {
  const slug = f.replace(/\.md$/, "");
  const { data, body } = parseFrontMatter(await fs.readFile(path.join(dir, f), "utf8"));
  pages.push({
    slug,
    path: normalizeRoute(data.path || slug),
    title: data.title || "",
    description: data.description || "",
    body: body.trim() + "\n",
  });
}
await upsert("pages", pages);

// Settings
const settings = await readJson(path.join(ROOT, "content", "settings.json"), null);
if (settings) await upsert("settings", [{ id: 1, data: settings }]);

// Enquiries saved locally before the move
const enquiries = await readJson(path.join(ROOT, "storage", "enquiries.json"), []);
await upsert(
  "enquiries",
  enquiries.map((e) => ({
    id: e.id,
    created_at: e.createdAt,
    status: e.status,
    name: e.name,
    phone: e.phone,
    city: e.city ?? null,
    stage: e.stage ?? null,
    course: e.course ?? "",
    locations: e.locations ?? [],
    budget: e.budget ?? "",
    college: e.college ?? null,
    page: e.page ?? null,
    notes: e.notes ?? null,
  })),
);

// Uploaded images saved locally before the move
const TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };
const uploadsDir = path.join(ROOT, "storage", "uploads");
let files = [];
try {
  files = (await fs.readdir(uploadsDir)).filter((f) => TYPES[path.extname(f).toLowerCase()]);
} catch {}
for (const f of files) {
  const res = await fetch(`${url}/storage/v1/object/uploads/${encodeURIComponent(f)}`, {
    method: "POST",
    headers: { ...auth, "Content-Type": TYPES[path.extname(f).toLowerCase()], "x-upsert": "false" },
    body: await fs.readFile(path.join(uploadsDir, f)),
  });
  console.log(`image ${f}: ${res.ok ? "uploaded" : res.status === 409 || res.status === 400 ? "already there" : `failed ${res.status}`}`);
}

console.log("Done.");
