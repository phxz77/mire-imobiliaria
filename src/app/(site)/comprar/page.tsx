import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogFallback, CatalogView } from "@/components/catalog/catalog-view";
import { getCachedCatalog } from "@/lib/queries";
import { parseCatalogQuery } from "@/lib/query";

export const metadata: Metadata = {
  title: "Imóveis à venda em Engenheiro Coelho",
  description:
    "Casas, apartamentos, terrenos, imóveis comerciais e chácaras à venda com a MIRE Imobiliária, em Engenheiro Coelho – SP.",
  alternates: { canonical: "/comprar" },
};

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = parseCatalogQuery(await searchParams, "sale");
  const data = await getCachedCatalog(query);
  return (
    <CatalogView
      data={data}
      query={query}
      title="Imóveis à venda"
      intro="Casas, apartamentos, terrenos e outros imóveis publicados pela MIRE para compra."
    />
  );
}
