import "server-only";

/**
 * Minimal server-side Supabase client (REST + Storage) using the secret key.
 * Never import this from a client component: the key bypasses row level security.
 */

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.");
  }
  return { url, key };
}

function authHeaders(key: string): Record<string, string> {
  // New-style keys (sb_secret_…) go in the apikey header only; legacy JWT keys also as a bearer token.
  return key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
}

async function fail(res: Response, what: string): Promise<never> {
  let detail = "";
  try {
    const body = await res.json();
    detail = body.message || body.error || body.msg || "";
  } catch {}
  throw new Error(`${what} failed (${res.status})${detail ? `: ${detail}` : ""}`);
}

/* ---------------- Database (PostgREST) ---------------- */

type Query = Record<string, string>;

function restUrl(table: string, query: Query = {}) {
  const { url } = config();
  const qs = new URLSearchParams(query).toString();
  return `${url}/rest/v1/${table}${qs ? `?${qs}` : ""}`;
}

export const db = {
  async select<T>(table: string, query: Query = {}): Promise<T[]> {
    const { key } = config();
    const res = await fetch(restUrl(table, query), { headers: authHeaders(key), cache: "no-store" });
    if (!res.ok) await fail(res, `Reading ${table}`);
    return res.json();
  },

  /** Insert, or update the existing row with the same primary key. */
  async upsert<T>(table: string, rows: T | T[], returning = false): Promise<T[]> {
    const { key } = config();
    const res = await fetch(restUrl(table), {
      method: "POST",
      headers: {
        ...authHeaders(key),
        "Content-Type": "application/json",
        Prefer: `resolution=merge-duplicates,return=${returning ? "representation" : "minimal"}`,
      },
      body: JSON.stringify(rows),
      cache: "no-store",
    });
    if (!res.ok) await fail(res, `Saving to ${table}`);
    return returning ? res.json() : [];
  },

  async insert<T>(table: string, row: T): Promise<T> {
    const { key } = config();
    const res = await fetch(restUrl(table), {
      method: "POST",
      headers: { ...authHeaders(key), "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(row),
      cache: "no-store",
    });
    if (!res.ok) await fail(res, `Saving to ${table}`);
    return (await res.json())[0];
  },

  async update(table: string, query: Query, patch: Record<string, unknown>) {
    const { key } = config();
    const res = await fetch(restUrl(table, query), {
      method: "PATCH",
      headers: { ...authHeaders(key), "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(patch),
      cache: "no-store",
    });
    if (!res.ok) await fail(res, `Updating ${table}`);
  },

  async remove(table: string, query: Query) {
    const { key } = config();
    const res = await fetch(restUrl(table, query), {
      method: "DELETE",
      headers: { ...authHeaders(key), Prefer: "return=minimal" },
      cache: "no-store",
    });
    if (!res.ok) await fail(res, `Deleting from ${table}`);
  },
};

/** PostgREST equality filter value, e.g. { slug: eq("abc") }. */
export const eq = (v: string | number) => `eq.${v}`;

/* ---------------- Storage ---------------- */

export const BUCKET = "uploads";

const objectUrl = (name: string) => `${config().url}/storage/v1/object/${BUCKET}/${encodeURIComponent(name)}`;

export const storage = {
  async put(name: string, body: ArrayBuffer, contentType: string) {
    const { key } = config();
    const res = await fetch(objectUrl(name), {
      method: "POST",
      headers: { ...authHeaders(key), "Content-Type": contentType, "x-upsert": "false" },
      body,
      cache: "no-store",
    });
    if (!res.ok) await fail(res, "Uploading the image");
  },

  async get(name: string): Promise<Response | null> {
    const { key } = config();
    const res = await fetch(objectUrl(name), { headers: authHeaders(key), cache: "no-store" });
    if (res.status === 400 || res.status === 404) return null;
    if (!res.ok) await fail(res, "Reading the image");
    return res;
  },

  async remove(name: string) {
    const { key } = config();
    const res = await fetch(`${config().url}/storage/v1/object/${BUCKET}`, {
      method: "DELETE",
      headers: { ...authHeaders(key), "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: [name] }),
      cache: "no-store",
    });
    if (!res.ok) await fail(res, "Deleting the image");
  },

  async list(): Promise<{ name: string; size: number; created: string }[]> {
    const { url, key } = config();
    const res = await fetch(`${url}/storage/v1/object/list/${BUCKET}`, {
      method: "POST",
      headers: { ...authHeaders(key), "Content-Type": "application/json" },
      body: JSON.stringify({ prefix: "", limit: 1000, offset: 0, sortBy: { column: "created_at", order: "desc" } }),
      cache: "no-store",
    });
    if (!res.ok) await fail(res, "Listing images");
    const items: { name: string; id: string | null; created_at: string; metadata?: { size?: number } }[] = await res.json();
    return items
      .filter((i) => i.id && !i.name.startsWith("."))
      .map((i) => ({ name: i.name, size: i.metadata?.size ?? 0, created: i.created_at }));
  },
};
