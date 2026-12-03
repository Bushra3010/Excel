import Image from "next/image";
import Link from "next/link";
import { footerColumns, whatsappLink } from "@/lib/site";
import { getSettings } from "@/lib/store";
import { WhatsAppIcon } from "./Header";

export default async function Footer() {
  const site = await getSettings();
  const whatsappHref = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  return (
    <footer className="mt-24 bg-navy-950 text-slate-300">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1fr_2.4fr]">
        <div>
          <div className="inline-block rounded-2xl bg-white px-4 py-2">
            <Image src="/brand/excel-admission-logo-wide.png" alt={site.name} width={456} height={236} className="h-14 w-auto" />
          </div>
          <p className="mt-5 max-w-sm text-sm leading-6 text-slate-400">{site.description}</p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white hover:brightness-95"
          >
            <WhatsAppIcon /> Chat on WhatsApp
          </a>
          <ul className="mt-6 space-y-1.5 text-sm text-slate-400">
            <li><a href={`tel:${site.phoneTel}`} className="hover:text-brand-300">{site.phoneDisplay}</a></li>
            <li><a href={`mailto:${site.email}`} className="hover:text-brand-300">{site.email}</a></li>
            <li>{site.hours}</li>
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold tracking-wide text-white">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="text-slate-400 transition hover:text-brand-300">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {site.name}. All rights reserved.</p>
          <p className="max-w-2xl sm:text-right">{site.footerNote}</p>
        </div>
      </div>
    </footer>
  );
}
