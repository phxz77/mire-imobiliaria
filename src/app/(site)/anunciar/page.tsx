import type { Metadata } from "next";
import { ListingForm } from "@/components/forms/public-forms";
import { getPublicShell } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Anunciar imóvel",
  description: "Envie seu imóvel para análise da MIRE Imobiliária. A publicação só acontece depois da conferência da equipe.",
  alternates: { canonical: "/anunciar" },
};

export default async function Page() {
  const shell = await getPublicShell();
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-16">
      <div>
        <p className="text-[11px] uppercase tracking-[0.28em] text-brass">Proprietários</p>
        <h1 className="mt-3 font-serif text-5xl font-light">Anuncie seu imóvel com a MIRE.</h1>
        <p className="mt-5 text-base leading-7 text-muted">
          Conte o essencial do imóvel e, se quiser, envie fotografias. A solicitação fica registrada para a equipe. Nada é publicado automaticamente.
        </p>
      </div>
      <div className="border border-line bg-white p-5 sm:p-8">
        <ListingForm types={shell.types} />
      </div>
    </div>
  );
}
