import Image from "next/image";
import Link from "next/link";
import ShortlistForm from "@/components/ShortlistForm";
import CollegeCard from "@/components/CollegeCard";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";
import HeroSearch from "@/components/HeroSearch";
import HeroBanner, { type BannerSlide } from "@/components/HeroBanner";
import CourseTabs, { type CourseTab } from "@/components/CourseTabs";
import { CountUp, RotatingWord } from "@/components/Motion";
import { getColleges, getSettings } from "@/lib/store";
import { toDir } from "@/lib/dir";
import type { College } from "@/lib/content";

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
      {/* HERO: picture banner carousel */}
      <section className="bg-white pt-4 sm:pt-6">
        <div className="container-x">
          <HeroBanner slides={bannerSlides(total)} />
        </div>
      </section>

      {/* SEARCH + TRUST ROW */}
      <section className="container-x pt-6 sm:pt-10">
        <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 lg:max-w-2xl">
            <h1 className="text-2xl font-extrabold leading-tight text-navy-600 sm:text-3xl lg:text-4xl">
              Find the college that fits your{" "}
              <RotatingWord words={site.heroWords.length ? site.heroWords : ["goals"]} className="text-ink" />
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 sm:mt-2 sm:text-base">Engineering, BBA / MBA &amp; Law colleges by course, budget and city.</p>
          </div>
          <div className="w-full lg:max-w-xl">
            <HeroSearch />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted">Popular:</span>
              {["JEE", "COMEDK", "MHT-CET", "CAT", "CLAT"].map((t) => (
                <Link key={t} href={`/colleges?route=${encodeURIComponent(t)}`} className="chip hover:border-navy-300">{t}</Link>
              ))}
            </div>
          </div>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-4 sm:gap-4">
          {[
            { i: "🎓", t: `${total}+ programmes`, s: "Verified listings" },
            { i: "₹", t: "Fees with sources", s: "Checked Dec 2026" },
            { i: "💬", t: "₹0 first call", s: "Free counselling" },
            { i: "🤝", t: "No false promises", s: "We never sell seats" },
          ].map((x) => (
            <li key={x.t} className="flex items-center gap-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-sm sm:gap-3 sm:p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-50 text-base font-bold text-navy-600 sm:h-10 sm:w-10 sm:text-lg" aria-hidden>{x.i}</span>
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold leading-tight text-ink sm:text-sm sm:font-bold">{x.t}</span>
                <span className="mt-0.5 block text-[11px] leading-tight text-muted sm:text-xs">{x.s}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* COURSE TABS */}
      <section className="container-x py-12 sm:py-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">Explore by course</h2>
            <p className="mt-1 text-sm text-muted">Pick a course, then compare colleges side by side.</p>
          </div>
          <Link href="/colleges" className="hidden text-sm font-semibold text-navy-600 hover:underline sm:inline">All {total} colleges →</Link>
        </div>
        <CourseTabs tabs={courseTabs(colleges)} />
      </section>

      {/* LOGO STRIP */}
      <section className="border-y border-line bg-soft py-8">
        <div className="container-x">
          <p className="text-center text-xs font-bold tracking-[0.2em] text-muted uppercase">
            Colleges students ask us about
          </p>
        </div>
        <div className="group/marquee relative mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="flex w-max animate-marquee-slow gap-4 group-hover/marquee:[animation-play-state:paused]">
            {[...featured, ...featured, ...featured].map((c, n) => (
              <Link key={c.slug + n} href={`/colleges/${c.slug}`} aria-hidden={n >= featured.length} tabIndex={n >= featured.length ? -1 : undefined} className="group flex w-40 shrink-0 flex-col items-center gap-2 rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-1 hover:shadow-lg" title={c.name}>
                {c.logo && <Image src={c.logo} alt={`${c.name} logo`} width={56} height={56} unoptimized={c.logo.endsWith(".svg")} className="h-12 w-12 object-contain transition duration-300 group-hover:scale-110" />}
                <span className="text-center text-xs font-semibold text-slate-600">{c.short_name || c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED COLLEGES */}
      <section className="bg-soft py-20">
        <div className="container-x">
          <div data-reveal suppressHydrationWarning className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="eyebrow"><span className="h-px w-6 bg-brand-500" /> Featured</span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Colleges families ask about most</h2>
              <p className="mt-2 text-muted">Previous-cycle (2026) fees and admission routes, verified December 2026.</p>
            </div>
            <Link href="/colleges" className="text-sm font-semibold text-navy-600 hover:underline">View all {total} colleges →</Link>
          </div>
          <div data-stagger suppressHydrationWarning className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((c) => <CollegeCard key={c.slug} c={toDir(c)} />)}
          </div>
        </div>
      </section>

      {/* GUIDANCE + FORM */}
      <section id="how-we-help" className="container-x scroll-mt-32 py-20">
        <div data-reveal suppressHydrationWarning className="grid items-start gap-12 lg:grid-cols-2">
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
        <div data-reveal suppressHydrationWarning className="rounded-3xl border border-line bg-gradient-to-br from-navy-50 to-white p-8 sm:p-12">
          <h2 className="max-w-3xl text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
            Look beyond the college name: course, cost, entry requirements and city.
          </h2>
          <p className="mt-2 italic text-muted">A good shortlist checks all four, together.</p>
          <div data-stagger suppressHydrationWarning className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
        <div data-stagger suppressHydrationWarning className="mt-10 grid gap-5 md:grid-cols-3">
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
            <dl data-stagger suppressHydrationWarning className="mt-8 grid grid-cols-2 gap-4">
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
            <ol data-stagger suppressHydrationWarning className="mt-6 space-y-4">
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
        <div data-reveal suppressHydrationWarning className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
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

function bannerSlides(total: number): BannerSlide[] {
  return [
    { src: "/images/campus-split-hd.webp", alt: "Aerial view of a university campus courtyard at golden hour", tag: "2027 Admissions open", title: "Find the college that fits your goals", sub: `${total}+ verified Engineering, MBA & Law programmes`, cta: "Explore colleges", href: "/colleges" },
    { src: "/images/city-bengaluru-hd.webp", alt: "Modern college campus in Bengaluru", tag: "Bengaluru", title: "Engineering & MBA in Bengaluru", sub: "COMEDK, KCET & JEE routes, explained simply", cta: "See Bengaluru colleges", href: "/colleges-in-bangalore" },
    { src: "/images/campus-study-hd.webp", alt: "Students studying in a lecture hall", tag: "Free counselling", title: "Talk to a counsellor for ₹0", sub: "Get a shortlist that fits your marks and budget", cta: "Build my shortlist", href: "/guidance" },
    { src: "/images/city-delhi-ncr-hd.webp", alt: "College campus in Delhi NCR", tag: "Delhi NCR", title: "Colleges across Delhi NCR", sub: "Delhi, Noida, Greater Noida & Gurugram", cta: "See Delhi NCR colleges", href: "/colleges-in-delhi-ncr" },
    { src: "/images/city-uttarakhand-hd.webp", alt: "Residential campus in the hills of Uttarakhand", tag: "Uttarakhand", title: "Residential campuses in the hills", sub: "Colleges in and around Dehradun", cta: "See Uttarakhand colleges", href: "/colleges-in-uttarakhand" },
  ];
}

/** Course tabs for the home page, with every count taken from the college data. */
function courseTabs(colleges: College[]): CourseTab[] {
  const of = (k: string) => colleges.filter((c) => c.stream_key === k);
  const inLoc = (list: College[], loc: string) => list.filter((c) => (c.region_label || c.city_label) === loc).length;
  const byRoute = (list: College[], r: string) => list.filter((c) => c.admission_routes.includes(r)).length;
  const href = (course: string, extra: Record<string, string> = {}) => `/colleges?${new URLSearchParams({ course, ...extra })}`;

  const bt = of("btech");
  const mba = of("mba");
  const law = of("law");

  const tabs: CourseTab[] = [
    {
      key: "btech",
      label: "Engineering",
      sub: "B.Tech / B.E.",
      cards: [
        { title: "All B.Tech colleges", badge: "Most searched", icon: "⚙️", count: bt.length, href: "/engineering-colleges" },
        { title: "B.Tech in Bengaluru", badge: "COMEDK · KCET", icon: "🏙️", count: inLoc(bt, "Bengaluru"), href: href("btech", { loc: "Bengaluru" }) },
        { title: "B.Tech in Delhi NCR", badge: "JEE · Direct", icon: "🏛️", count: inLoc(bt, "Delhi NCR"), href: href("btech", { loc: "Delhi NCR" }) },
        { title: "B.Tech in Pune", badge: "MHT-CET", icon: "📍", count: inLoc(bt, "Pune"), href: href("btech", { loc: "Pune" }) },
        { title: "B.Tech in Mumbai", badge: "MHT-CET", icon: "🌆", count: inLoc(bt, "Mumbai"), href: href("btech", { loc: "Mumbai" }) },
        { title: "Through JEE Main", badge: "Entrance route", icon: "📝", count: byRoute(bt, "JEE"), href: href("btech", { route: "JEE" }) },
        { title: "Through COMEDK", badge: "Entrance route", icon: "📝", count: byRoute(bt, "COMEDK"), href: href("btech", { route: "COMEDK" }) },
        { title: "Direct admission", badge: "No entrance", icon: "🎯", count: byRoute(bt, "Direct"), href: href("btech", { route: "Direct" }) },
      ],
    },
    {
      key: "mba",
      label: "Management",
      sub: "BBA / MBA / PGDM",
      cards: [
        { title: "All MBA / PGDM colleges", badge: "Most searched", icon: "📊", count: mba.length, href: "/mba-colleges" },
        { title: "MBA in Bengaluru", badge: "CAT · MAT", icon: "🏙️", count: inLoc(mba, "Bengaluru"), href: href("mba", { loc: "Bengaluru" }) },
        { title: "MBA in Mumbai", badge: "CAT · XAT", icon: "🌆", count: inLoc(mba, "Mumbai"), href: href("mba", { loc: "Mumbai" }) },
        { title: "MBA in Pune", badge: "SNAP · CAT", icon: "📍", count: inLoc(mba, "Pune"), href: href("mba", { loc: "Pune" }) },
        { title: "Through CAT", badge: "Entrance route", icon: "📝", count: byRoute(mba, "CAT"), href: href("mba", { route: "CAT" }) },
        { title: "Through XAT", badge: "Entrance route", icon: "📝", count: byRoute(mba, "XAT"), href: href("mba", { route: "XAT" }) },
        { title: "Through GMAT", badge: "Entrance route", icon: "🌍", count: byRoute(mba, "GMAT"), href: href("mba", { route: "GMAT" }) },
        { title: "Through MAT", badge: "Entrance route", icon: "📝", count: byRoute(mba, "MAT"), href: href("mba", { route: "MAT" }) },
      ],
    },
    {
      key: "law",
      label: "Law",
      sub: "BA LLB / LLB",
      cards: [
        { title: "All law colleges", badge: "Most searched", icon: "⚖️", count: law.length, href: "/law-colleges" },
        { title: "Through CLAT", badge: "NLUs & more", icon: "📝", count: byRoute(law, "CLAT"), href: href("law", { route: "CLAT" }) },
        { title: "Law in Delhi NCR", badge: "CLAT · AILET", icon: "🏛️", count: inLoc(law, "Delhi NCR"), href: href("law", { loc: "Delhi NCR" }) },
        { title: "Law in Bengaluru", badge: "CLAT", icon: "🏙️", count: inLoc(law, "Bengaluru"), href: href("law", { loc: "Bengaluru" }) },
        { title: "National Law Universities", badge: "Top choice", icon: "🏅", count: law.filter((c) => /national law/i.test(c.name)).length, href: href("law", { q: "National Law" }) },
        { title: "Direct admission", badge: "No entrance", icon: "🎯", count: byRoute(law, "Direct"), href: href("law", { route: "Direct" }) },
      ],
    },
    {
      key: "city",
      label: "By city",
      sub: "All courses",
      cards: [
        { title: "Bengaluru", badge: "Tech hub", icon: "🏙️", count: colleges.filter((c) => c.region_label === "Bengaluru").length, href: "/colleges-in-bangalore" },
        { title: "Delhi NCR", badge: "Capital region", icon: "🏛️", count: colleges.filter((c) => c.region_label === "Delhi NCR").length, href: "/colleges-in-delhi-ncr" },
        { title: "Pune", badge: "Student city", icon: "📍", count: colleges.filter((c) => c.region_label === "Pune").length, href: "/colleges?loc=Pune" },
        { title: "Mumbai", badge: "Finance hub", icon: "🌆", count: colleges.filter((c) => c.region_label === "Mumbai").length, href: "/colleges?loc=Mumbai" },
        { title: "Uttarakhand", badge: "Residential", icon: "⛰️", count: colleges.filter((c) => c.region_label === "Uttarakhand").length, href: "/colleges-in-uttarakhand" },
      ],
    },
  ];
  // Hide any card the data can't back up.
  return tabs.map((t) => ({ ...t, cards: t.cards.filter((c) => c.count > 0) }));
}
