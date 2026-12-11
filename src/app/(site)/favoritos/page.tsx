import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { PropertyCard } from "@/components/property/property-card";
import { repository } from "@/lib/db";
import { getPublicShell } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Favoritos",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Carregando favoritos…</p>}>
      <Favorites />
    </Suspense>
  );
}

async function Favorites() {
  const jar = await cookies();
  const visitor = jar.get("mire_vid")?.value;
  const shell = await getPublicShell();
  const ids = visitor ? await repository().favoriteIds(visitor) : [];
  const properties = (await repository().allProperties()).filter(
    (property) => ids.includes(property.id) && property.published && property.status === "available",
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <h1 className="font-serif text-5xl font-light">Favoritos</h1>
      <p className="mt-4 max-w-xl text-muted">Os imóveis marcados neste navegador. A lista fica neste aparelho e não exige cadastro.</p>
      {properties.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} types={shell.types} settings={shell.settings} />
          ))}
        </div>
      ) : (
        <p className="mt-10 border border-dashed border-line px-5 py-12 text-sm text-muted">Você ainda não favoritou imóveis.</p>
      )}
    </div>
  );
}
