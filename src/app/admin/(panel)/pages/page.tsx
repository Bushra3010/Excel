import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { normalizeRoute } from "@/lib/content";
import { readPagesRaw } from "@/lib/store";
import { PageHead } from "@/components/admin/ui";

export const metadata = { title: "Pages" };
export const instant = false;

export default async function PagesAdmin() {
  await requireAdmin();
  const pages = (await readPagesRaw())
    .map((p) => ({ slug: p.slug, title: (p.meta.title || p.slug).replace(/\s*\|\s*Excel Admission$/, ""), route: normalizeRoute(p.meta.path || p.slug) }))
    .filter((p) => p.route !== "/")
    .sort((a, b) => a.route.localeCompare(b.route));

  return (
    <>
      <PageHead title="Pages" sub="Guides, course and city pages, and policies. College profiles are edited under Colleges.">
        <Link href="/admin/pages/new" className="btn-accent !py-2">+ New page</Link>
      </PageHead>
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs tracking-wide text-muted uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Title</th>
              <th className="px-4 py-3 font-semibold">Address</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {pages.map((p) => (
              <tr key={p.slug} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/pages/${p.slug}`} className="font-semibold text-navy-900 hover:text-navy-600">{p.title}</Link>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.route}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link href={`/admin/pages/${p.slug}`} className="font-semibold text-navy-600 hover:underline">Edit</Link>
                  <a href={p.route} target="_blank" rel="noopener noreferrer" className="ml-4 text-muted hover:text-navy-600">View ↗</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
