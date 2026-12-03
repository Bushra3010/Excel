import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/store";
import { PageHead } from "@/components/admin/ui";
import SettingsForm from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <PageHead title="Settings" sub="Contact details and the text that appears on every page." />
      <SettingsForm settings={settings} />
    </>
  );
}
