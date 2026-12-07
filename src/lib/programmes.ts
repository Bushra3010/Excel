import type { College } from "./content";

/** One course / branch row on a college page. Fees are in rupees. */
export type Programme = {
  course: string;
  branch: string;
  duration_years: number;
  annual_fee: number;
  entrance: string;
};

const round = (n: number) => Math.round(n / 5000) * 5000;

/**
 * SAMPLE rows, used until real per-branch data is added to a college
 * (as `programmes` in its data). They are scaled from the college's listed
 * annual tuition so they look plausible, but they are NOT published fees:
 * the page labels them as sample data.
 */
function sampleProgrammes(c: College): Programme[] {
  const base = c.annual_tuition_range_inr?.min ?? { btech: 150000, mba: 400000, law: 200000 }[c.stream_key];
  const top = c.annual_tuition_range_inr?.max ?? base;
  const entrance = c.admission_routes.slice(0, 2).join(" / ") || "Direct";
  const row = (course: string, branch: string, duration_years: number, fee: number): Programme => ({
    course,
    branch,
    duration_years,
    annual_fee: round(fee),
    entrance,
  });

  if (c.stream_key === "btech")
    return [
      row("B.Tech", "Computer Science & Engineering", 4, Math.max(top, base * 1.2)),
      row("B.Tech", "CSE (AI & Machine Learning)", 4, Math.max(top, base * 1.2) * 1.05),
      row("B.Tech", "Information Technology", 4, base * 1.1),
      row("B.Tech", "Electronics & Communication", 4, base),
      row("B.Tech", "Electrical & Electronics", 4, base * 0.95),
      row("B.Tech", "Mechanical Engineering", 4, base * 0.9),
      row("B.Tech", "Civil Engineering", 4, base * 0.9),
    ];
  if (c.stream_key === "mba") {
    const rows = [
      row("MBA", "Finance", 2, base),
      row("MBA", "Marketing", 2, base),
      row("MBA", "Human Resources", 2, base * 0.95),
      row("MBA", "Business Analytics", 2, base * 1.08),
      row("MBA", "Operations & Supply Chain", 2, base * 0.95),
    ];
    if (/BBA/i.test(c.programme)) rows.push(row("BBA", "General Management", 3, base * 0.55));
    return rows;
  }
  return [
    row("BA LLB (Hons.)", "Integrated law", 5, base),
    row("BBA LLB (Hons.)", "Integrated law", 5, base * 1.05),
    row("LLB", "3-year law", 3, base * 0.8),
    row("LLM", "Postgraduate law", 1, base * 0.9),
  ];
}

/** Real programmes when the college has them, otherwise sample rows (flagged). */
export function programmesFor(c: College): { rows: Programme[]; sample: boolean } {
  if (c.programmes?.length) return { rows: c.programmes, sample: false };
  return { rows: sampleProgrammes(c), sample: true };
}

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
