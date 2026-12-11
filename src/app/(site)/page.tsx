import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";
import { getCachedHome } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Imóveis em Engenheiro Coelho",
  description:
    "Seu próximo imóvel começa aqui. Compre ou alugue com a MIRE Imobiliária, em Engenheiro Coelho – SP.",
  alternates: { canonical: "/" },
};

export default async function Page() {
  const data = await getCachedHome();
  return <HomePage data={data} />;
}
