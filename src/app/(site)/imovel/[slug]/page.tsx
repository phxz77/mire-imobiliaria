import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Bath, BedDouble, CarFront, Ruler } from "lucide-react";
import { Gallery } from "@/components/property/gallery";
import { PropertyCard } from "@/components/property/property-card";
import { JsonLd } from "@/components/site/chrome";
import { LeadForm } from "@/components/forms/public-forms";
import { countLabel, formatArea, formatPrice, purposeLabel, siteUrl, statusLabel } from "@/lib/format";
import { getCachedProperty, getCachedSlugs } from "@/lib/queries";
import { typeName } from "@/lib/query";
import { propertyWhatsApp } from "@/lib/whatsapp";
import { primaryButton } from "@/lib/ui";

export async function generateStaticParams() {
  const slugs = await getCachedSlugs();
  if (!slugs.length) return [{ slug: "__placeholder__" }];
  return slugs.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "__placeholder__") return { title: "Imóvel", robots: { index: false, follow: false } };
  const data = await getCachedProperty(slug);
  if (!data.property) return { title: "Imóvel não encontrado", robots: { index: false, follow: false } };
  const property = data.property;
  const description = property.description.slice(0, 160);
  return {
    title: `${property.title} em ${property.city}`,
    description,
    alternates: { canonical: `/imovel/${property.slug}` },
    robots: property.demo ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: property.title,
      description,
      images: property.images[0] ? [{ url: property.images[0].url, alt: property.images[0].alt }] : undefined,
    },
  };
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-16 text-sm text-muted">Carregando imóvel…</div>}>
      <PropertyPage params={params} />
    </Suspense>
  );
}

async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();
  const data = await getCachedProperty(slug);
  if (!data.property) notFound();
  const property = data.property;
  const canonical = `${siteUrl()}/imovel/${property.slug}`;
  const listing = property.demo
    ? null
    : {
        "@context": "https://schema.org",
        "@type": "RealEstateListing",
        name: property.title,
        description: property.description,
        url: canonical,
        datePosted: property.createdAt,
        image: property.images.map((image) => image.url),
        address: property.showAddress && property.address
          ? {
              "@type": "PostalAddress",
              streetAddress: property.address,
              addressLocality: property.city,
              addressRegion: property.state,
              addressCountry: "BR",
            }
          : undefined,
      };

  return (
    <article className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
      {listing ? <JsonLd data={listing} /> : null}
      <nav className="text-sm text-muted" aria-label="Trilha">
        <Link href="/">Início</Link>
        <span> / </span>
        <Link href={property.purpose === "rent" ? "/alugar" : "/comprar"}>{purposeLabel(property.purpose)}</Link>
        <span> / </span>
        <span>{property.code}</span>
      </nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.7fr)]">
        <div>
          <Gallery images={property.images} title={property.title} />
          <div className="mt-8">
            <p className="text-[11px] uppercase tracking-[0.22em] text-brass">
              {purposeLabel(property.purpose)} · {typeName(data.types, property.typeSlug)} · {property.code}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-light md:text-5xl">{property.title}</h1>
            <p className="mt-3 text-muted">{property.neighborhood} · {property.city} – {property.state}</p>
            {property.showAddress && property.address ? <p className="mt-2 text-sm">Endereço: {property.address}</p> : <p className="mt-2 text-sm text-muted">Endereço sob consulta.</p>}
            {property.demo ? (
              <p className="mt-5 border border-brass/40 bg-[#f8f1e4] p-4 text-sm leading-6">
                Este anúncio é uma demonstração da plataforma. Não representa uma oferta real da MIRE e não deve ser tratado como imóvel disponível.
              </p>
            ) : null}
            <div className="mt-8 whitespace-pre-line text-base leading-8 text-ink/85">{property.description}</div>
            <h2 className="mt-10 font-serif text-3xl font-light">Características</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <li className="border border-line p-4"><BedDouble className="mb-2 h-4 w-4" aria-hidden />{countLabel(property.bedrooms, "quarto", "quartos")}<br />{countLabel(property.suites, "suíte", "suítes")}</li>
              <li className="border border-line p-4"><Bath className="mb-2 h-4 w-4" aria-hidden />{countLabel(property.bathrooms, "banheiro", "banheiros")}</li>
              <li className="border border-line p-4"><CarFront className="mb-2 h-4 w-4" aria-hidden />{countLabel(property.parking, "vaga", "vagas")}</li>
              <li className="border border-line p-4"><Ruler className="mb-2 h-4 w-4" aria-hidden />{formatArea(property.area)}</li>
            </ul>
            {property.features.length ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {property.features.map((feature) => (
                  <li key={feature} className="border border-line px-3 py-2 text-sm">{feature}</li>
                ))}
              </ul>
            ) : null}
            {property.lat != null && property.lng != null ? (
              <div className="mt-10">
                <h2 className="font-serif text-3xl font-light">Localização</h2>
                <iframe
                  title="Mapa da localização informada para este imóvel"
                  className="mt-4 h-80 w-full border border-line"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${property.lng - 0.02}%2C${property.lat - 0.02}%2C${property.lng + 0.02}%2C${property.lat + 0.02}&layer=mapnik&marker=${property.lat}%2C${property.lng}`}
                />
                <a className="mt-3 inline-block text-sm underline" href={`https://www.openstreetmap.org/?mlat=${property.lat}&mlon=${property.lng}#map=16/${property.lat}/${property.lng}`} target="_blank" rel="noopener noreferrer">
                  Abrir mapa
                </a>
              </div>
            ) : null}
          </div>
        </div>
        <aside className="h-fit border border-line bg-white p-6 lg:sticky lg:top-24">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{statusLabel(property.status)}</p>
          <p className="mt-2 font-serif text-4xl">{formatPrice(property.price, property.purpose)}</p>
          {property.condoFee != null ? <p className="mt-2 text-sm text-muted">Condomínio {formatPrice(property.condoFee)}</p> : null}
          {property.iptu != null ? <p className="text-sm text-muted">IPTU {formatPrice(property.iptu)}</p> : null}
          <a href={propertyWhatsApp(data.settings, property)} target="_blank" rel="noopener noreferrer" className={`${primaryButton} mt-6 w-full`}>
            Falar sobre este imóvel
          </a>
          <div className="mt-8">
            <h2 className="font-serif text-2xl font-light">Tenho interesse</h2>
            <div className="mt-4">
              <LeadForm propertyId={property.id} propertyLabel={`${property.code} · ${property.title}`} />
            </div>
          </div>
        </aside>
      </div>
      {data.related.length ? (
        <section className="mt-16">
          <h2 className="font-serif text-3xl font-light">Outros imóveis</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {data.related.map((item) => (
              <PropertyCard key={item.id} property={item} types={data.types} settings={data.settings} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
