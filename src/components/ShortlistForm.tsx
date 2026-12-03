"use client";

import { useState, useTransition } from "react";
import { whatsappLink } from "@/lib/site";
import { submitEnquiry } from "@/lib/actions/enquiry";
import { useSettings } from "./SiteProvider";

const courses = [
  "Engineering & Technology",
  "BBA, MBA & PGDM (Management)",
  "Law (BA LLB / BBA LLB / LLB)",
  "Computer Applications",
  "Commerce",
  "Not decided yet",
];
const locations = ["Bengaluru", "Delhi NCR", "Uttarakhand", "Open to options"];
const budgets = [
  "Under ₹2 lakh / year",
  "₹2–4 lakh / year",
  "₹4–8 lakh / year",
  "Above ₹8 lakh / year",
  "Not sure yet",
];
const stages = ["Class 11", "Class 12", "Class 12 passed", "Graduate", "Working professional"];

const field =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-navy-400 focus:ring-4 focus:ring-navy-100";
const label = "mb-1.5 block text-sm font-semibold text-navy-900";

export default function ShortlistForm({
  compact = false,
  college,
  page,
}: {
  compact?: boolean;
  college?: string;
  page?: string;
}) {
  const site = useSettings();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pending, startTransition] = useTransition();
  const [website, setWebsite] = useState("");
  const [course, setCourse] = useState("");
  const [locs, setLocs] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");

  const toggleLoc = (l: string) =>
    setLocs((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]));

  function next(e: React.FormEvent) {
    e.preventDefault();
    if (!course || !budget) {
      setError("Please choose a course and a budget range.");
      return;
    }
    setError("");
    setStep(2);
  }

  const message = () =>
    [
      `Hi ${site.name}, I'd like help building my college shortlist.`,
      `Name: ${name}`,
      `Mobile: ${phone}`,
      city && `City: ${city}`,
      stage && `Academic stage: ${stage}`,
      college && `College: ${college}`,
      `Course: ${course}`,
      `Preferred location: ${locs.length ? locs.join(", ") : "Open to options"}`,
      `Budget: ${budget}`,
    ]
      .filter(Boolean)
      .join("\n");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[6-9]\d{9}$/.test(phone.replace(/\D/g, "").slice(-10))) {
      setError("Please enter your name and a valid 10-digit mobile number.");
      return;
    }
    setError("");
    startTransition(async () => {
      try {
        const res = await submitEnquiry({ name, phone, city, stage, course, locations: locs, budget, college, page, website });
        if (!res.ok) return setError(res.error);
        setStep(3);
      } catch {
        setError("Something went wrong. Please try again, or message us on WhatsApp.");
      }
    });
  }

  return (
    <div id="start" className={`card scroll-mt-32 p-6 sm:p-8 ${compact ? "" : "shadow-xl shadow-navy-900/5"}`}>
      <div className="mb-5 flex items-center justify-between">
        <span className="eyebrow">{step === 3 ? "Done" : `Step ${step} of 2`}</span>
        <div className="flex gap-1.5">
          <span className={`h-1.5 w-8 rounded-full ${step >= 1 ? "bg-brand-500" : "bg-line"}`} />
          <span className={`h-1.5 w-8 rounded-full ${step >= 2 ? "bg-brand-500" : "bg-line"}`} />
        </div>
      </div>
      <h2 className="text-2xl font-extrabold text-navy-900">
        {step === 1 ? "Start your college shortlist" : step === 2 ? "Where should we reach you?" : "Request received"}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {step === 1 ? "Tell us what matters to you." : step === 2 ? "A counsellor will get back to you on WhatsApp." : "No spam, and your first conversation is ₹0."}
      </p>

      {step === 3 ? (
        <div className="mt-6 space-y-4" role="status">
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Thanks, {name.split(" ")[0]}. We have your details and a counsellor will contact you on {phone}.
          </div>
          <a
            href={whatsappLink(site.whatsappNumber, message())}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent w-full"
          >
            Continue on WhatsApp now
          </a>
        </div>
      ) : step === 1 ? (
        <form onSubmit={next} className="mt-6 space-y-5">
          <div>
            <label htmlFor="course" className={label}>What would you like to study?</label>
            <select id="course" className={field} value={course} onChange={(e) => setCourse(e.target.value)}>
              <option value="">Choose a course</option>
              {courses.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className={label}>Preferred study location</legend>
            <div className="flex flex-wrap gap-2">
              {locations.map((l) => {
                const on = locs.includes(l);
                return (
                  <button
                    type="button"
                    key={l}
                    aria-pressed={on}
                    onClick={() => toggleLoc(l)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                      on
                        ? "border-navy-700 bg-navy-700 text-white"
                        : "border-line bg-white text-slate-700 hover:border-navy-300"
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div>
            <label htmlFor="budget" className={label}>Approximate annual tuition budget</label>
            <select id="budget" className={field} value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="">Select budget range</option>
              {budgets.map((b) => <option key={b}>{b}</option>)}
            </select>
            <p className="mt-1.5 text-xs text-muted">
              Excludes accommodation and living expenses. Choose “Not sure yet” if you need help estimating.
            </p>
          </div>
          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          <button type="submit" className="btn-accent w-full">Continue →</button>
          <p className="text-center text-xs text-muted">
            Contact details are collected in the next step. Guidance does not guarantee admission.
          </p>
        </form>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <div>
            <label htmlFor="name" className={label}>Student name</label>
            <input id="name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <label htmlFor="phone" className={label}>Mobile number</label>
            <input id="phone" className={field} inputMode="tel" placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className={label}>Your city</label>
              <input id="city" className={field} value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div>
              <label htmlFor="stage" className={label}>Academic stage</label>
              <select id="stage" className={field} value={stage} onChange={(e) => setStage(e.target.value)}>
                <option value="">Select</option>
                {stages.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="btn-ghost">← Back</button>
            <button type="submit" disabled={pending} className="btn-accent flex-1 disabled:opacity-60">
              {pending ? "Sending…" : "Get my shortlist"}
            </button>
          </div>
          <p className="text-center text-xs text-muted">
            Never share passwords, OTPs or payment details with anyone claiming to represent us.
          </p>
        </form>
      )}
    </div>
  );
}
