import Link from "next/link";
import { whatsappLink } from "@/lib/site";
import { getSettings } from "@/lib/store";
import { WhatsAppIcon } from "./Header";

export default async function CtaBand() {
  const site = await getSettings();
  const whatsappHref = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  return (
    <section className="container-x mt-8">
      <div data-reveal suppressHydrationWarning className="relative overflow-hidden rounded-3xl bg-navy-900 px-6 py-12 text-white sm:px-12">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-navy-500/40 blur-3xl" aria-hidden />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-widest uppercase text-brand-200">
              Free 2027 shortlist
            </span>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">Ready to start?</h2>
            <p className="mt-3 max-w-xl text-navy-100">
              Tell us your course and budget. Your first counselling conversation is ₹0, with no admission guarantees and no pressure.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/guidance" className="btn-accent">Request guidance</Link>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-navy-900 hover:bg-navy-50">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
