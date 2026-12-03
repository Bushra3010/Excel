import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { readCollegesRaw } from "@/lib/store";
import { PageHead } from "@/components/admin/ui";
import CollegeTable from "@/components/admin/CollegeTable";

export const metadata = { title: "Colleges" };
export const instant = false;

export default async function CollegesAdmin() {
  await requireAdmin();
  const colleges = (await readCollegesRaw()).sort((a, b) => a.listing_number - b.listing_number);
  const rows = colleges.map((c) => ({
    slug: c.slug,
    name: c.name,
    stream: c.institution_type,
    stream_key: c.stream_key,
    city: c.city_label,
    region: c.region_label,
    fee: c.fee_label,
    logo: c.logo,
    listing: c.listing_number,
    featured: c.featured_on_home,
  }));
  return (
    <>
      <PageHead title="Colleges" sub={`${colleges.length} colleges listed on the website.`}>
        <Link href="/admin/colleges/new" className="btn-accent !py-2">+ Add college</Link>
      </PageHead>
      <CollegeTable rows={rows} />
    </>
  );
}
