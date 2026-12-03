import { requireAdmin } from "@/lib/auth";
import { emptyForm } from "@/lib/college-form";
import { listBuiltInImages, listUploads, readCollegesRaw } from "@/lib/store";
import CollegeForm from "@/components/admin/CollegeForm";

export const metadata = { title: "Add college" };
export const instant = false;

export default async function NewCollege() {
  await requireAdmin();
  const colleges = await readCollegesRaw();
  const next = Math.max(0, ...colleges.map((c) => c.listing_number)) + 1;
  const images = [...(await listUploads()).map((u) => u.url), ...(await listBuiltInImages())];
  const regions = [...new Set(colleges.map((c) => c.region_label))].sort();
  const routes = [...new Set(colleges.flatMap((c) => c.admission_routes))].sort();
  return <CollegeForm initial={emptyForm(next)} images={images} regions={regions} routes={routes} />;
}
