import { PropertyForm } from "@/components/admin/property-form";
import { repository } from "@/lib/db";

export const instant = false;

export default async function Page() {
  const repo = repository();
  const [types, code] = await Promise.all([repo.listTypes(), repo.nextCode()]);
  return (
    <div>
      <h1 className="mb-8 font-serif text-4xl font-light">Novo imóvel</h1>
      <PropertyForm types={types.filter((type) => type.active)} suggestedCode={code} />
    </div>
  );
}
