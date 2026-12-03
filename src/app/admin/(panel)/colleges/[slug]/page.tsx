import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { toForm } from "@/lib/college-form";
import { listBuiltInImages, listUploads, readCollegesRaw } from "@/lib/store";
import CollegeForm from "@/components/admin/CollegeForm";

export const metadata = { title: "Edit college" };
export const instant = false;

export default async function EditCollege({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const colleges = await readCollegesRaw();
  const c = colleges.find((x) => x.slug === slug);
  if (!c) notFound();
  const images = [...(await listUploads()).map((u) => u.url), ...(await listBuiltInImages())];
  const regions = [...new Set(colleges.map((x) => x.region_label))].sort();
  const routes = [...new Set(colleges.flatMap((x) => x.admission_routes))].sort();
  return <CollegeForm initial={toForm(c)} originalSlug={c.slug} images={images} regions={regions} routes={routes} />;
}
