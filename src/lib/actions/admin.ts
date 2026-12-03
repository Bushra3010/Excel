"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { fromForm, type CollegeFormValues } from "@/lib/college-form";
import { normalizeRoute, slugify } from "@/lib/content";
import { defaultSettings, type Settings } from "@/lib/site";
import {
  CONTENT_TAG,
  deleteCollege,
  deleteEnquiry,
  deletePage,
  deleteUpload,
  readCollegesRaw,
  readPageRaw,
  readPagesRaw,
  saveCollege,
  savePage,
  saveSettings,
  updateEnquiry,
  type Enquiry,
} from "@/lib/store";

export type Result = { ok: true; message?: string } | { ok: false; error: string; values?: Record<string, string> };

const fail = (e: unknown): Result => ({ ok: false, error: e instanceof Error ? e.message : "Something went wrong." });

/* ---------------- Colleges ---------------- */

export async function saveCollegeAction(values: CollegeFormValues, originalSlug?: string): Promise<Result & { slug?: string }> {
  await requireAdmin();
  try {
    const list = await readCollegesRaw();
    const existing = originalSlug ? list.find((c) => c.slug === originalSlug) : undefined;
    if (originalSlug && !existing) return { ok: false, error: "This college no longer exists." };
    const college = fromForm(values, existing);
    await saveCollege(college, originalSlug);
    updateTag(CONTENT_TAG);
    return { ok: true, slug: college.slug, message: "College saved. The website is updated." };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCollegeAction(slug: string) {
  await requireAdmin();
  await deleteCollege(slug);
  updateTag(CONTENT_TAG);
  redirect("/admin/colleges");
}

/* ---------------- Pages ---------------- */

export type PageInput = { title: string; path: string; description: string; body: string };

export async function savePageAction(input: PageInput, originalSlug?: string): Promise<Result & { slug?: string }> {
  await requireAdmin();
  try {
    const title = input.title.trim();
    if (!title) return { ok: false, error: "Give the page a title." };
    const route = normalizeRoute(input.path || slugify(title));
    if (!/^\/[a-z0-9\-/]*$/.test(route)) return { ok: false, error: "The page address can only use lowercase letters, numbers, dashes and slashes." };
    if (/^\/(admin|uploads|api|_next|brand|images)(\/|$)/.test(route) || /^\/colleges\/./.test(route))
      return { ok: false, error: "That address is reserved. Choose another one." };

    const pages = await readPagesRaw();
    const clash = pages.find((p) => normalizeRoute(p.meta.path || p.slug) === route && p.slug !== originalSlug);
    if (clash) return { ok: false, error: `Another page (“${clash.meta.title || clash.slug}”) already uses ${route}.` };

    let slug = originalSlug;
    if (!slug) {
      slug = slugify(route === "/" ? "home" : route.replace(/\//g, "-")) || slugify(title);
      if (await readPageRaw(slug)) slug = `${slug}-${Date.now().toString(36)}`;
    }
    await savePage(slug, { path: route, title, description: input.description.trim() }, input.body);
    updateTag(CONTENT_TAG);
    return { ok: true, slug, message: "Page published." };
  } catch (e) {
    return fail(e);
  }
}

export async function deletePageAction(slug: string) {
  await requireAdmin();
  const page = await readPageRaw(slug);
  const route = page ? normalizeRoute(page.meta.path || slug) : "";
  if (route === "/" || route === "/colleges") throw new Error("This page is built in and can't be deleted.");
  await deletePage(slug);
  updateTag(CONTENT_TAG);
  redirect("/admin/pages");
}

/* ---------------- Settings ---------------- */

const lines = (s: unknown) => String(s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

export async function saveSettingsAction(_prev: Result | undefined, form: FormData): Promise<Result> {
  await requireAdmin();
  try {
    const str = (k: keyof Settings) => String(form.get(k) ?? "").trim();
    const settings: Settings = {
      name: str("name") || defaultSettings.name,
      tagline: str("tagline"),
      description: str("description"),
      whatsappNumber: str("whatsappNumber").replace(/\D/g, ""),
      whatsappMessage: str("whatsappMessage"),
      phoneDisplay: str("phoneDisplay"),
      phoneTel: str("phoneTel").replace(/[^\d+]/g, ""),
      email: str("email"),
      hours: str("hours"),
      heroWords: lines(form.get("heroWords")).slice(0, 10),
      tickerItems: lines(form.get("tickerItems")).slice(0, 12),
      footerNote: str("footerNote"),
    };
    if (settings.whatsappNumber.length < 10)
      return { ok: false, error: "Enter the WhatsApp number with country code, e.g. 919876543210.", values: Object.fromEntries([...form.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)])) };
    await saveSettings(settings);
    updateTag(CONTENT_TAG);
    return { ok: true, message: "Settings saved. The website is updated." };
  } catch (e) {
    return fail(e);
  }
}

/* ---------------- Media ---------------- */

export async function deleteMediaAction(name: string) {
  await requireAdmin();
  await deleteUpload(name);
  updateTag(CONTENT_TAG);
}

/* ---------------- Enquiries ---------------- */

export async function updateEnquiryAction(id: string, patch: { status?: Enquiry["status"]; notes?: string }) {
  await requireAdmin();
  const clean: Partial<Pick<Enquiry, "status" | "notes">> = {};
  if (patch.status && ["new", "contacted", "closed"].includes(patch.status)) clean.status = patch.status;
  if (typeof patch.notes === "string") clean.notes = patch.notes.slice(0, 2000);
  await updateEnquiry(id, clean);
  updateTag("enquiries");
}

export async function deleteEnquiryAction(id: string) {
  await requireAdmin();
  await deleteEnquiry(id);
  updateTag("enquiries");
}
