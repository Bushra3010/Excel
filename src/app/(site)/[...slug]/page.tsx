import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CollegeCard from "@/components/CollegeCard";
import { toDir } from "@/lib/dir";
import PageHero from "@/components/PageHero";
import PageSidebar from "@/components/PageSidebar";
import ShortlistForm from "@/components/ShortlistForm";
import CtaBand from "@/components/CtaBand";
import { getColleges, getPageByRoute, listPages } from "@/lib/store";

// Pages with their own hand-built routes
const CUSTOM = new Set(["/", "/colleges"]);

// Every path is prerendered from generateStaticParams; the whole page depends on the URL.
export const instant = false;

export async function generateStaticParams() {
  return (await listPages())
    .filter((p) => !CUSTOM.has(p.route))
    .map((p) => ({ slug: p.route.replace(/^\//, "").split("/") }));
}


async function load(params: Promise<{ slug: string[] }>) {
  const { slug } = await params;
  return getPageByRoute("/" + slug.join("/"));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const page = await load(params);
  if (!page) return {};
  return { title: page.title, description: page.description };
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const page = await load(params);
  if (!page) notFound();
  const bySlug = new Map((await getColleges()).map((c) => [c.slug, c]));

  const parts = page.route.split("/").filter(Boolean);
  const parent = parts.length > 1 ? await getPageByRoute("/" + parts.slice(0, -1).join("/")) : undefined;
  const crumbs = [
    { label: "Home", href: "/" },
    ...(parent ? [{ label: parent.hero.h1 || parent.title, href: parent.route }] : []),
    { label: page.hero.h1 },
  ];

  return (
    <>
      <PageHero eyebrow={page.hero.eyebrow} title={page.hero.h1} lead={page.hero.lead} meta={page.hero.meta} crumbs={crumbs} />
      <div className="container-x grid gap-10 py-12 sm:py-16 xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:gap-16">
        <div className="min-w-0">
          {page.blocks.map((b, i) => {
            if (b.type === "form")
              return (
                <div key={i} id="enquiry" data-reveal className="my-10 max-w-3xl scroll-mt-32">
                  <ShortlistForm page={page.route} />
                </div>
              );
            if (b.type === "cards")
              return (
                <div key={i} data-stagger className="my-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 min-[2200px]:grid-cols-4">
                  {b.slugs.map((slug) => {
                    const c = bySlug.get(slug);
                    return c ? <CollegeCard key={slug} c={toDir(c)} /> : null;
                  })}
                </div>
              );
            return <article key={i} data-reveal className="prose-ea" dangerouslySetInnerHTML={{ __html: b.html }} />;
          })}
        </div>
        <PageSidebar current={page.route} />
      </div>
      <CtaBand />
    </>
  );
}
