import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { toDir } from "@/lib/dir";
import PageHero from "@/components/PageHero";
import PageSidebar from "@/components/PageSidebar";
import ShortlistForm from "@/components/ShortlistForm";
import CtaBand from "@/components/CtaBand";
import CollegeDirectory from "@/components/CollegeDirectory";
import { bannerImagesForRoute } from "@/lib/banners";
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

  // Colleges named on the page come first, right under the banner, with filters.
  const listed = [...new Set(page.blocks.flatMap((b) => (b.type === "cards" ? b.slugs : [])))]
    .map((slug) => bySlug.get(slug))
    .filter((c): c is NonNullable<typeof c> => !!c);
  const oneStream = listed.length > 0 && listed.every((c) => c.stream_key === listed[0].stream_key);

  return (
    <>
      <PageHero eyebrow={page.hero.eyebrow} title={page.hero.h1} lead={page.hero.lead} meta={page.hero.meta} crumbs={crumbs} images={bannerImagesForRoute(page.route)} />
      {listed.length > 0 && (
        <section id="colleges" className="scroll-mt-32 bg-soft py-10 sm:py-12">
          <div className="container-x">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">{listed.length} colleges to compare</h2>
              <a href="#enquiry" className="hidden text-sm font-semibold text-navy-600 hover:underline sm:inline">Need help choosing? →</a>
            </div>
            <CollegeDirectory colleges={listed.map(toDir)} hideCourse={oneStream} />
          </div>
        </section>
      )}
      <div className="container-x grid gap-10 py-12 sm:py-16 xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:gap-16">
        <div className="min-w-0">
          {page.blocks.map((b, i) => {
            if (b.type === "form")
              return (
                <div key={i} id="enquiry" data-reveal suppressHydrationWarning className="my-10 max-w-3xl scroll-mt-32">
                  <ShortlistForm page={page.route} />
                </div>
              );
            // Shown in the list above instead.
            if (b.type === "cards") return null;
            return <article key={i} data-reveal suppressHydrationWarning className="prose-ea" dangerouslySetInnerHTML={{ __html: b.html }} />;
          })}
        </div>
        <PageSidebar current={page.route} />
      </div>
      <CtaBand />
    </>
  );
}
