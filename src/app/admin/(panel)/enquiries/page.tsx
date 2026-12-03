import { requireAdmin } from "@/lib/auth";
import { listEnquiries } from "@/lib/store";
import { PageHead } from "@/components/admin/ui";
import EnquiryList from "@/components/admin/EnquiryList";

export const metadata = { title: "Enquiries" };
export const instant = false;

export default async function EnquiriesPage() {
  await requireAdmin();
  const enquiries = await listEnquiries();
  return (
    <>
      <PageHead title="Enquiries" sub="Students who filled in the shortlist form on the website.">
        <a href="/admin/enquiries.csv" className="btn-ghost !py-2">Download CSV</a>
      </PageHead>
      <EnquiryList enquiries={enquiries} />
    </>
  );
}
