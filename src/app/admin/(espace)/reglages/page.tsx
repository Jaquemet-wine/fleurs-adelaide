import { requireAdmin } from "@/lib/supabase/auth";
import { getSettings } from "@/lib/data";
import { PageTitle } from "@/components/admin/ui";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "Réglages" };

export default async function SettingsAdmin() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <PageTitle>Réglages</PageTitle>
      <SettingsForm settings={settings} />
    </>
  );
}
