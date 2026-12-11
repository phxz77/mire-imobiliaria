import { ContentForm } from "@/components/admin/content-form";
import { repository } from "@/lib/db";

export const instant = false;

export default async function Page() {
  const settings = await repository().getSettings();
  return (
    <div>
      <h1 className="mb-8 font-serif text-4xl font-light">Conteúdo</h1>
      <ContentForm settings={settings} />
    </div>
  );
}
