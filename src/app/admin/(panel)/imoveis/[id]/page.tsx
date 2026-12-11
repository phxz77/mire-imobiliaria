import { notFound } from "next/navigation";
import { PropertyForm } from "@/components/admin/property-form";
import { repository } from "@/lib/db";

export const instant = false;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const repo = repository();
  const [property, types] = await Promise.all([repo.getPropertyById(id), repo.listTypes()]);
  if (!property) notFound();
  return (
    <div>
      <h1 className="mb-2 font-serif text-4xl font-light">Editar {property.code}</h1>
      <p className="mb-8 text-sm text-muted">O endereço público permanece /imovel/{property.slug}</p>
      <PropertyForm types={types} property={property} suggestedCode={property.code} />
    </div>
  );
}
