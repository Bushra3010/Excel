"use server";

import { addEnquiry } from "@/lib/store";

export type EnquiryInput = {
  name: string;
  phone: string;
  city?: string;
  stage?: string;
  course: string;
  locations: string[];
  budget: string;
  college?: string;
  page?: string;
  website?: string; // honeypot: real people leave it empty
};

const clip = (v: unknown, n = 120) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** Public action used by the shortlist form. Saves the lead for the admin "Enquiries" inbox. */
export async function submitEnquiry(input: EnquiryInput): Promise<{ ok: true } | { ok: false; error: string }> {
  if (input.website) return { ok: true }; // bot: pretend it worked
  const name = clip(input.name, 80);
  const digits = clip(input.phone, 20).replace(/\D/g, "").slice(-10);
  if (!name || !/^[6-9]\d{9}$/.test(digits)) {
    return { ok: false, error: "Please enter your name and a valid 10-digit mobile number." };
  }
  const course = clip(input.course);
  const budget = clip(input.budget);
  if (!course || !budget) return { ok: false, error: "Please choose a course and a budget range." };
  await addEnquiry({
    name,
    phone: digits,
    city: clip(input.city, 80) || undefined,
    stage: clip(input.stage, 60) || undefined,
    course,
    budget,
    locations: Array.isArray(input.locations) ? input.locations.slice(0, 6).map((l) => clip(l, 40)).filter(Boolean) : [],
    college: clip(input.college, 160) || undefined,
    page: clip(input.page, 200) || undefined,
  });
  return { ok: true };
}
