import Image from "next/image";
import Link from "next/link";
import ShortlistForm from "@/components/ShortlistForm";
import CollegeCard from "@/components/CollegeCard";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";
import HeroSearch from "@/components/HeroSearch";
import HeroSlideshow from "@/components/HeroSlideshow";
import { CountUp, RotatingWord } from "@/components/Motion";
import { WhatsAppIcon } from "@/components/Header";
import { getColleges, getSettings } from "@/lib/store";
import { toDir } from "@/lib/dir";
import { whatsappLink } from "@/lib/site";

const streams = [
  {
    n: "01",
    title: "B.Tech",
    href: "/admissions/btech",
    text: "Compare B.Tech and B.E. campuses by annual tuition, city and admission route—from JEE Main and COMEDK to state and direct applications.",
    icon: "⚙️",
  },
  {
    n: "02",
    title: "BBA / MBA / PGDM",
    href: "/admissions/mba",
    text: "Compare BBA, MBA and PGDM programmes by entrance exam (NPAT, SET, CUET, CAT, XAT, MAT, GMAT), total programme fee and city across Bengaluru, Mumbai and Pune.",
    icon: "📊",
  },
  {
    n: "03",
    title: "Law",
    href: "/admissions/law",
    text: "Explore 5-year integrated BA LLB / BBA LLB degrees and 3-year LLB programmes across NLUs and leading private law schools.",
    icon: "⚖️",
  },
];

const cities = [
  { name: "Bengaluru", text: "Tech corridors, KCET and COMEDK routes.", img: "/images/city-bengaluru-hd.webp", href: "/colleges-in-bangalore" },
  { name: "Delhi NCR", text: "Delhi, Noida, Greater Noida and Gurugram.", img: "/images/city-delhi-ncr-hd.webp", href: "/colleges-in-delhi-ncr" },
  { name: "Uttarakhand", text: "Residential campuses in and around Dehradun.", img: "/images/city-uttarakhand-hd.webp", href: "/colleges-in-uttarakhand" },
];

const honest = [
  { title: "Every fee has a source", text: "Published fees show where they came from and when we last checked them." },
  { title: "Estimates say so", text: "Living costs and totals are labelled as estimates, never mixed with published fees." },
  { title: "Sponsored means labelled", text: "Any paid placement is marked, and we tell you about commercial relationships." },
];

const fourChecks = [
  { k: "Course", t: "Programme, specialisation and duration that match your goals.", i: "🎓" },
  { k: "Cost", t: "Published tuition, hostel and deposits, shown separately.", i: "₹" },
  { k: "Entry", t: "JEE, COMEDK, CAT, CLAT, state CETs or direct routes.", i: "📝" },
  { k: "City", t: "Commute, living costs and local quota rules.", i: "📍" },
];

const faqs = [
  { q: "Can you help if I haven’t decided on a college?", a: "Yes. Many students contact us before they have a specific college in mind. Starting with your preferred course, location, academic stage and approximate budget lets us discuss a balanced set of options for you to evaluate." },
  { q: "Can you guarantee admission?", a: "No. Excel Admission does not offer guaranteed admission or influence selection. Eligibility, seat allocation and admission decisions rest with the institutions and the relevant admission authorities." },
  { q: "Can I explore colleges in more than one city?", a: "Yes. Choose “Open to other locations” or tell your counsellor which cities you are considering. We can help you compare differences in cost of living, commute and admission routes." },
  { q: "What information should I keep ready?", a: "Your Class 10 and 12 marks (or graduation marks for PG), any entrance exam scores, your preferred course and an approximate annual budget. Never share passwords, OTPs or payment details with anyone claiming to represent us." },
  { q: "Is the guidance free?", a: "Initial discovery and counselling conversations are free for students and families. Where we have a commercial relationship with an institution, we disclose it and mark sponsored profiles clearly." },
  { q: "Are you an official representative of the colleges listed?", a: "No. Excel Admission is an independent guidance service. Unless a profile is marked “Sponsored” or a relationship is disclosed, we have no commercial arrangement with that institution." },
];

export default async function Home() {
  const colleges = await getColleges();
  const site = await getSettings();
  const featured = colleges.filter((c) => c.featured_on_home);
  const total = colleges.length;
  const streamCount = (k: string) => colleges.filter((c) => c.stream_key === k).length;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-50 via-white to-white">
        <div className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]" aria-hidden />
        <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-navy-200/40 blur-3xl" aria-hidden />
        <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" aria-hidden />
        <div className="container-x relative grid items-center gap-12 py-14 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-20">
          <div className="animate-slide-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-navy-700 uppercase shadow-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
              2027 Admissions · Engineering, BBA / MBA &amp; Law
            </span>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-navy-950 sm:text-6xl lg:text-7xl">
              Find the college
              <br />
              <span className="text-gradient">that fits your</span>{" "}
              <RotatingWord words={site.heroWords.length ? site.heroWords : ["goals"]} className="text-brand-500" />
            </h1>
            <div className="mt-6 h-1 w-16 rounded-full bg-brand-500" />
            <p className="mt-6 text-lg font-semibold text-navy-900">Colleges by course, budget and city, with honest guidance.</p>
            <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-600">
              Compare {total}+ verified Engineering, BBA / MBA &amp; Law programmes across Bengaluru, Delhi NCR, Pune, and Mumbai—with clear tuition ranges, JEE, COMEDK, CAT &amp; CLAT routes, and zero false promises.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["JEE Main", "COMEDK", "MHT-CET", "CAT", "CLAT", "CUET"].map((t) => (
                <span key={t} className="chip">{t}</span>
              ))}
            </div>
            <HeroSearch />
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-700">
              <li className="flex items-center gap-2"><Check /> Transparent tuition &amp; cap ranges</li>
              <li className="flex items-center gap-2"><Check /> Free first counselling discussion</li>
            </ul>
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-6">
              {[
                [`${total}+`, "Verified programmes"],
                ["3", "Regions covered"],
                ["5", "Course streams"],
                ["₹0", "First conversation"],
              ].map(([v, l], i) => (
                <div key={l} className={`${i ? "sm:border-l sm:border-line sm:pl-8" : ""}`}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-2xl font-extrabold text-navy-900"><CountUp value={v} /></dd>
                  <dd className="text-xs font-medium text-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative w-full animate-slide-up [animation-delay:150ms]">
            <div className="relative aspect-[4/5] lg:aspect-auto lg:h-[min(40rem,72vh)] overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl shadow-navy-900/15">
              <HeroSlideshow />
            </div>
            <FloatCard className="-left-6 top-10" dot="bg-brand-500" title="₹0" sub="Your first counselling conversation" />
            <FloatCard className="right-3 top-1/3 [animation-delay:1.5s]" dot="bg-navy-600" title={`${total}+ programmes`} sub="45 B.Tech · 16 MBA · 20 Law" />
            <FloatCard className="-left-4 top-[48%] [animation-delay:3s]" dot="bg-emerald-500" title="Every fee has a source" sub="Last verified: December 2026" />
          </div>
        </div>
      </section>

      {/* LOGO STRIP */}
      <section className="border-y border-line bg-white py-8">
        <div className="container-x">
          <p className="text-center text-xs font-bold tracking-[0.2em] text-muted uppercase">
            Independent guidance that compares {total}+ verified programmes
          </p>
        </div>
        <div className="group/marquee relative mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="flex w-max animate-marquee-slow gap-4 group-hover/marquee:[animation-play-state:paused]">
            {[...featured, ...featured, ...featured].map((c, n) => (
              <Link key={c.slug + n} href={`/colleges/${c.slug}`} aria-hidden={n >= featured.length} tabIndex={n >= featured.length ? -1 : undefined} className="group flex w-44 shrink-0 flex-col items-center gap-2 rounded-2xl border border-transparent p-4 transition hover:-translate-y-1 hover:border-line hover:bg-white hover:shadow-lg" title={c.name}>
                {c.logo && <Image src={c.logo} alt={`${c.name} logo`} width={56} height={56} unoptimized={c.logo.endsWith(".svg")} className="h-14 w-14 object-contain grayscale transition duration-300 group-hover:scale-110 group-hover:grayscale-0" />}
                <span className="text-center text-xs font-semibold text-slate-600">{c.short_name || c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STREAMS */}
      <section className="container-x py-20">
        <div data-reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="eyebrow"><span className="h-px w-6 bg-brand-500" /> 2027 Streams</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Start with what you want to study</h2>
            <p className="mt-2 text-muted">Pick your path — we&apos;ll help you find the right colleges.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/admissions" className="btn-ghost">Explore admissions guide</Link>
            <a href={whatsappLink(site.whatsappNumber, site.whatsappMessage)} target="_blank" rel="noopener noreferrer" className="btn-ghost"><WhatsAppIcon /> Chat on WhatsApp</a>
          </div>
        </div>
        <div data-stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {streams.map((s) => (
            <Link key={s.href} href={s.href} className="group card relative overflow-hidden p-7 transition hover:-translate-y-1 hover:border-navy-200 hover:shadow-xl hover:shadow-navy-900/5">
              <span className="absolute right-5 top-4 text-6xl font-extrabold text-navy-50 transition group-hover:text-brand-50">{s.n}</span>
              <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-navy-50 text-2xl">{s.icon}</span>
              <h3 className="relative mt-5 text-xl font-bold text-navy-950">{s.title}</h3>
              <p className="relative mt-2 text-sm leading-6 text-slate-600">{s.text}</p>
              <span className="relative mt-5 inline-flex text-sm font-semibold text-brand-600 group-hover:gap-2">Explore {s.title} →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED COLLEGES */}
      <section className="bg-soft py-20">
        <div className="container-x">
          <div data-reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="eyebrow"><span className="h-px w-6 bg-brand-500" /> Featured</span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Colleges families ask about most</h2>
              <p className="mt-2 text-muted">Previous-cycle (2026) fees and admission routes, verified December 2026.</p>
            </div>
            <Link href="/colleges" className="text-sm font-semibold text-navy-600 hover:underline">View all {total} colleges →</Link>
          </div>
          <div data-stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((c) => <CollegeCard key={c.slug} c={toDir(c)} />)}
          </div>
        </div>
      </section>

      {/* GUIDANCE + FORM */}
      <section id="how-we-help" className="container-x scroll-mt-32 py-20">
        <div data-reveal className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <span className="eyebrow"><span className="h-px w-6 bg-brand-500" /> Students &amp; parents</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Guidance that operates the way families decide</h2>
            <p className="mt-4 text-lg font-semibold text-navy-800">Compare real fees. Filter by rank. Skip false promises.</p>
            <p className="mt-2 text-slate-600">We help you compare. Admission decisions stay with the institutions, and we never promise a seat.</p>
            <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-3xl">
              <Image src="/images/campus-study-hd.webp" alt="Students in a lecture hall" fill sizes="(min-width:1024px) 45vw, 90vw" className="object-cover" />
              <div className="absolute inset-x-4 bottom-4 flex items-center gap-4 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur">
                <span className="text-3xl font-extrabold text-brand-500">01</span>
                <div>
                  <p className="font-bold text-navy-950">Independent by design</p>
                  <p className="text-sm text-slate-600">We help you compare. Admission decisions stay with the institutions.</p>
                </div>
              </div>
            </div>
          </div>
          <ShortlistForm page="/" />
        </div>
      </section>

      {/* FOUR CHECKS */}
      <section className="container-x">
        <div data-reveal className="rounded-3xl border border-line bg-gradient-to-br from-navy-50 to-white p-8 sm:p-12">
          <h2 className="max-w-3xl text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
            Look beyond the college name: course, cost, entry requirements and city.
          </h2>
          <p className="mt-2 italic text-muted">A good shortlist checks all four, together.</p>
          <div data-stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fourChecks.map((f) => (
              <div key={f.k} className="card p-5">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-lg font-bold text-brand-600">{f.i}</span>
                <p className="mt-4 font-bold text-navy-950">{f.k}</p>
                <p className="mt-1 text-sm text-slate-600">{f.t}</p>
              </div>
            ))}
          </div>
          <Link href="/#start" className="btn-accent mt-8">Build my shortlist</Link>
        </div>
      </section>

      {/* CITIES */}
      <section className="container-x py-20">
        <span className="eyebrow"><span className="h-px w-6 bg-brand-500" /> Campus hubs</span>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Where do you want to study?</h2>
        <p className="mt-2 text-muted">Each city changes the commute, the living costs and the admission routes.</p>
        <div data-stagger className="mt-10 grid gap-5 md:grid-cols-3">
          {cities.map((c) => (
            <Link key={c.href} href={c.href} className="group relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image src={c.img} alt={`${c.name} campus scene`} fill sizes="(min-width:768px) 33vw, 90vw" className="object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <h3 className="text-2xl font-extrabold">{c.name}</h3>
                <p className="mt-1 text-sm text-navy-100">{c.text}</p>
                <span className="mt-4 inline-flex rounded-full bg-brand-500 px-4 py-1.5 text-xs font-bold">Explore colleges →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HONEST */}
      <section className="bg-navy-950 py-20 text-white">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <span className="eyebrow !text-brand-300"><span className="h-px w-6 bg-brand-400" /> Transparent by design</span>
            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">Simple by design</h2>
            <dl data-stagger className="mt-8 grid grid-cols-2 gap-4">
              {[["3", "Regions covered"], ["5", "Course streams"], ["2", "Steps to enquire"], ["₹0", "For your first conversation"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <dd className="text-3xl font-extrabold text-brand-400"><CountUp value={v} /></dd>
                  <dt className="mt-1 text-sm text-navy-100">{l}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold">How we keep it honest</h3>
            <ol data-stagger className="mt-6 space-y-4">
              {honest.map((h, i) => (
                <li key={h.title} className="flex gap-5 rounded-2xl border border-white/10 bg-white/5 p-5">
                  <span className="text-2xl font-extrabold text-brand-400">0{i + 1}</span>
                  <div>
                    <p className="font-bold">{h.title}</p>
                    <p className="mt-1 text-sm text-navy-100">{h.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/guidance" className="btn-accent">Request guidance</Link>
              <Link href="/admissions/process" className="inline-flex items-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold hover:bg-white/10">How counselling works</Link>
            </div>
          </div>
        </div>
      </section>

      {/* SUMMARY + FAQ */}
      <section id="faq" className="container-x scroll-mt-32 py-20">
        <div data-reveal className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <span className="eyebrow"><span className="h-px w-6 bg-brand-500" /> 2027 summary</span>
            <h2 className="mt-3 text-2xl font-extrabold text-navy-950">Indian college admissions: fees, streams &amp; verification</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Excel Admission is an independent Indian admissions guidance platform helping students and families compare {total} tracked institutions across Engineering ({streamCount("btech")} B.Tech campuses), Management (BBA, MBA &amp; PGDM across {streamCount("mba")} B-schools), and Law ({streamCount("law")} NLUs and private law schools) in Bengaluru, Delhi NCR, Pune, Mumbai, and Uttarakhand. Using verified previous-cycle (2026) fee schedules, annual tuition ranges span ₹85,000–₹6.46 lakh for B.Tech, ₹1.5–4.5 lakh/yr for BBA, ₹2–16 lakh total for 2-year MBA/PGDM, and ₹1.1–6 lakh/yr for Law, via JEE Main, COMEDK, KCET, MHT-CET, CUET-UG, CAT, XAT, MAT, CLAT, and AILET.
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Initial shortlist conversations are free (₹0), with zero admission guarantees, and all programmes are cross-checked against official{" "}
              <a className="font-semibold text-navy-600 hover:underline" href="https://www.nirfindia.org" target="_blank" rel="noopener noreferrer">NIRF</a>,{" "}
              <a className="font-semibold text-navy-600 hover:underline" href="https://www.aicte-india.org" target="_blank" rel="noopener noreferrer">AICTE</a>,{" "}
              <a className="font-semibold text-navy-600 hover:underline" href="https://josaa.nic.in" target="_blank" rel="noopener noreferrer">JoSAA</a> and{" "}
              <a className="font-semibold text-navy-600 hover:underline" href="https://consortiumofnlus.ac.in" target="_blank" rel="noopener noreferrer">Consortium of NLUs</a> portals.
            </p>
          </div>
          <Faq items={faqs} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}

function Check() {
  return (
    <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-600">✓</span>
  );
}

function FloatCard({ className, dot, title, sub }: { className: string; dot: string; title: string; sub: string }) {
  return (
    <div className={`absolute hidden animate-float items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl shadow-navy-900/10 backdrop-blur sm:flex ${className}`}>
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
      <div>
        <p className="text-sm font-extrabold text-navy-950">{title}</p>
        <p className="text-[11px] text-muted">{sub}</p>
      </div>
    </div>
  );
}
