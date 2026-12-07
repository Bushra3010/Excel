import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import CollegeDirectory from "@/components/CollegeDirectory";
import CtaBand from "@/components/CtaBand";
import { getColleges, getPageByFile } from "@/lib/store";
import { toDir } from "@/lib/dir";
import { bannerImagesForRoute } from "@/lib/banners";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPageByFile("colleges");
  return p ? { title: p.title, description: p.description } : { title: "All colleges" };
}

export default async function CollegesPage() {
  const page = await getPageByFile("colleges");
  const colleges = await getColleges();
  const hero = page?.hero ?? { eyebrow: "", h1: "All colleges", lead: [] as string[] };
  const count = (k: string) => colleges.filter((c) => c.stream_key === k).length;

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.h1}
        lead={hero.lead}
        crumbs={[{ label: "Home", href: "/" }, { label: "All colleges" }]}
        images={bannerImagesForRoute("/colleges")}
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/admissions/btech" className="chip hover:bg-navy-100">B.Tech · {count("btech")}</Link>
          <Link href="/admissions/mba" className="chip hover:bg-navy-100">BBA / MBA / PGDM · {count("mba")}</Link>
          <Link href="/admissions/law" className="chip hover:bg-navy-100">Law · {count("law")}</Link>
        </div>
      </PageHero>
      <div className="container-x py-12">
        <CollegeDirectory colleges={colleges.map(toDir)} />
        <p className="mt-8 text-xs text-muted">
          Fee figures reflect previous-cycle (2026) tuition benchmarks for 2027 shortlisting; official 2027 fees are not yet announced.
        </p>
      </div>
      <CtaBand />
    </>
  );
}
