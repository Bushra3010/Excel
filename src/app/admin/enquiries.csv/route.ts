import { cookies } from "next/headers";
import { SESSION_COOKIE, verifyToken } from "@/lib/auth";
import { listEnquiries } from "@/lib/store";

const cell = (v: unknown) => {
  let s = Array.isArray(v) ? v.join("; ") : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  if (!verifyToken((await cookies()).get(SESSION_COOKIE)?.value)) return new Response("Unauthorized", { status: 401 });
  const rows = await listEnquiries();
  const cols = ["createdAt", "status", "name", "phone", "city", "stage", "course", "locations", "budget", "college", "page", "notes"] as const;
  const ist = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  const csv = [
    cols.map((c) => (c === "createdAt" ? "received (IST)" : c)).join(","),
    ...rows.map((r) => cols.map((c) => cell(c === "createdAt" ? ist(r.createdAt) : r[c])).join(",")),
  ].join("\r\n");
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="enquiries.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
