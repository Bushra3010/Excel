import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { normalizeRoute, splitBody } from "@/lib/content";
import { listBuiltInImages, listUploads, readCollegesRaw, readPageRaw } from "@/lib/store";
import PageEditor from "@/components/admin/PageEditor";

export const metadata = { title: "Edit page" };
export const instant = false;

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) notFound();
  const page = await readPageRaw(slug);
  if (!page) notFound();
  const route = normalizeRoute(page.meta.path || slug);
  const colleges = (await readCollegesRaw()).map((c) => ({ slug: c.slug, name: c.name, city: c.city_label }));
  const images = [...(await listUploads()).map((u) => u.url), ...(await listBuiltInImages())];
  return (
    <PageEditor
      originalSlug={slug}
      builtIn={route === "/colleges"}
      initial={{
        title: (page.meta.title || "").replace(/\s*\|\s*Excel Admission$/, ""),
        path: route,
        description: page.meta.description || "",
        ...splitBody(page.body),
      }}
      colleges={colleges}
      images={images}
    />
  );
}
