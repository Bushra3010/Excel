import { requireAdmin } from "@/lib/auth";
import { listBuiltInImages, listUploads, readCollegesRaw } from "@/lib/store";
import PageEditor from "@/components/admin/PageEditor";

export const metadata = { title: "New page" };
export const instant = false;

export default async function NewPage() {
  await requireAdmin();
  const colleges = (await readCollegesRaw()).map((c) => ({ slug: c.slug, name: c.name, city: c.city_label }));
  const images = [...(await listUploads()).map((u) => u.url), ...(await listBuiltInImages())];
  return (
    <PageEditor
      initial={{
        title: "",
        path: "",
        description: "",
        eyebrow: "",
        heading: "",
        intro: "",
        content: "## A section heading\n\nWrite your text here.\n\n[[form]]\n",
      }}
      colleges={colleges}
      images={images}
    />
  );
}
