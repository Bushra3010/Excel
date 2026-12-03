import Link from "next/link";
import { footerColumns, whatsappLink } from "@/lib/site";
import { getSettings } from "@/lib/store";
import { WhatsAppIcon } from "./Header";

export default async function PageSidebar({ current }: { current: string }) {
  const site = await getSettings();
  const whatsappHref = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  const groups = footerColumns.filter((c) => c.title !== "Information");
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-32 max-h-[calc(100vh-9rem)] space-y-5 overflow-y-auto pb-2">
        <div className="rounded-2xl bg-navy-900 p-6 text-white">
          <p className="text-xs font-bold tracking-widest text-brand-300 uppercase">Free 2027 shortlist</p>
          <p className="mt-2 text-lg font-extrabold">Talk to a counsellor</p>
          <p className="mt-1 text-sm text-navy-100">Your first conversation is ₹0. {site.hours}.</p>
          <div className="mt-5 grid gap-2">
            <Link href="/guidance" className="btn-accent">Request guidance</Link>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-navy-900 hover:bg-navy-50">
              <WhatsAppIcon /> WhatsApp
            </a>
            <a href={`tel:${site.phoneTel}`} className="text-center text-sm font-semibold text-navy-100 hover:text-white">
              {site.phoneDisplay}
            </a>
          </div>
        </div>

        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="card p-5">
            <p className="text-xs font-bold tracking-widest text-muted uppercase">{g.title}</p>
            <ul className="mt-3 space-y-1">
              {g.links.map((l) => {
                const active = l.href === current;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-lg px-3 py-2 text-sm transition ${
                        active ? "bg-navy-50 font-semibold text-navy-800" : "text-slate-600 hover:bg-soft hover:text-navy-700"
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>
    </aside>
  );
}
