import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { JsonLd, WhatsAppFloat } from "@/components/site/chrome";
import { FavoritesProvider } from "@/components/property/favorites";
import { getPublicShell } from "@/lib/queries";
import { siteUrl } from "@/lib/format";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const shell = await getPublicShell();
  const data = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: shell.settings.companyName,
    legalName: shell.settings.legalName,
    taxID: shell.settings.cnpj,
    url: siteUrl(),
    email: shell.settings.email,
    telephone: `+${shell.settings.whatsapp}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: shell.settings.address,
      addressLocality: shell.settings.city,
      addressRegion: shell.settings.state,
      postalCode: shell.settings.cep,
      addressCountry: "BR",
    },
    areaServed: shell.locations.map((location) => `${location.city} - ${location.state}`),
  };

  return (
    <>
      <JsonLd data={data} />
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-4 focus:py-3">
        Pular para o conteúdo
      </a>
      <Header settings={shell.settings} />
      <FavoritesProvider>
        <main id="conteudo" className="min-h-screen pt-20">{children}</main>
      </FavoritesProvider>
      <Footer settings={shell.settings} />
      <WhatsAppFloat settings={shell.settings} />
    </>
  );
}
