import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogFallback, CatalogView } from "@/components/catalog/catalog-view";
import { getCachedCatalog } from "@/lib/queries";
import { parseCatalogQuery } from "@/lib/query";

export const metadata: Metadata = {
  title: "Imóveis para alugar em Engenheiro Coelho",
  description:
    "Imóveis para alugar com a MIRE Imobiliária. Residenciais e comerciais publicados a partir de Engenheiro Coelho – SP.",
  alternates: { canonical: "/alugar" },
};

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = parseCatalogQuery(await searchParams, "rent");
  const data = await getCachedCatalog(query);
  return (
    <CatalogView
      data={data}
      query={query}
      title="Imóveis para alugar"
      intro="Locações publicadas pela equipe da MIRE, com valor mensal e características de cada imóvel."
    />
  );
}
