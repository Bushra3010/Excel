import { requireAdmin } from "@/lib/auth";
import { listUploads } from "@/lib/store";
import { PageHead } from "@/components/admin/ui";
import MediaManager from "@/components/admin/MediaManager";

export const metadata = { title: "Media" };
export const instant = false;

export default async function MediaPage() {
  await requireAdmin();
  const uploads = await listUploads();
  return (
    <>
      <PageHead title="Media" sub="Upload logos, photos and banners, then use them in colleges and pages. PNG, JPG, WebP, GIF or SVG, up to 5 MB each." />
      <MediaManager uploads={uploads} />
    </>
  );
}
