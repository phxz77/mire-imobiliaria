import Image from "next/image";
import Link from "next/link";
import { HeroSearch } from "@/components/search/hero-search";
import { PropertyCard } from "@/components/property/property-card";
import { heroContent, generalWhatsApp } from "@/lib/whatsapp";
import { lightButton, secondaryButton } from "@/lib/ui";
import type { getCachedHome } from "@/lib/queries";

type HomeData = Awaited<ReturnType<typeof getCachedHome>>;

function Heading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[11px] uppercase tracking-[0.28em] text-brass">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-4xl font-light tracking-tight md:text-5xl">{title}</h2>
      {text ? <p className="mt-4 text-base leading-7 text-muted">{text}</p> : null}
    </div>
  );
}

function Showcase({
  eyebrow,
  title,
  text,
  items,
  data,
  href,
}: {
  eyebrow: string;
  title: string;
  text: string;
  items: HomeData["sale"]["items"];
  data: HomeData;
  href: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Heading eyebrow={eyebrow} title={title} text={text} />
        <Link href={href} className="text-[12px] uppercase tracking-[0.16em]">Ver catálogo</Link>
      </div>
      {items.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((property) => (
            <PropertyCard key={property.id} property={property} types={data.types} settings={data.settings} />
          ))}
        </div>
      ) : (
        <p className="mt-8 border border-dashed border-line bg-white px-5 py-10 text-sm leading-6 text-muted">
          Em breve, novas oportunidades nesta seleção. A equipe publica os imóveis pelo painel.
        </p>
      )}
    </section>
  );
}

export function HomePage({ data }: { data: HomeData }) {
  const hero = heroContent(data.settings);
  return (
    <>
      <section className="relative -mt-20 flex min-h-[100svh] items-end overflow-hidden pt-28">
        <Image src={hero.image} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/20" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-8 sm:px-8 sm:pb-12">
          <p className="text-[11px] uppercase tracking-[0.32em] text-brass-2">MIRE Imobiliária · {data.settings.city}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl font-light leading-[1.05] tracking-tight text-paper sm:text-6xl lg:text-7xl">
            {hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-paper/80 sm:text-lg">{hero.subtitle}</p>
          <div className="mt-8 max-sm:pr-16">
            <HeroSearch options={data.options} />
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-5 py-5 sm:px-8">
          {data.types.map((type) => (
            <Link key={type.id} href={`/comprar?tipo=${type.slug}`} className="shrink-0 border border-line bg-white px-4 py-3 text-sm hover:border-ink">
              {type.name}
            </Link>
          ))}
        </div>
      </section>

      {data.hasDemo ? (
        <p className="mx-auto max-w-7xl px-5 pt-10 text-sm leading-6 text-muted sm:px-8">
          Os anúncios marcados como demonstração apresentam a plataforma. Eles não são ofertas reais e podem ser removidos no painel.
        </p>
      ) : null}

      <Showcase
        eyebrow="Venda"
        title="Destaques para compra"
        text="Imóveis marcados pela equipe para quem busca comprar."
        items={data.sale.items}
        data={data}
        href="/comprar"
      />
      <div className="bg-paper-2">
        <Showcase
          eyebrow="Aluguel"
          title="Destaques para locação"
          text="Opções de aluguel com as condições informadas em cada anúncio."
          items={data.rent.items}
          data={data}
          href="/alugar"
        />
      </div>
      <Showcase
        eyebrow="Novos"
        title="Recém-cadastrados"
        text="O que entrou por último na vitrine publicada."
        items={data.recent.items}
        data={data}
        href="/comprar?ordem=recentes"
      />
      <div className="bg-white">
        <Showcase
          eyebrow="Seleção"
          title="Oportunidades especiais"
          text="Imóveis que a equipe destacou como oportunidade."
          items={data.special.items}
          data={data}
          href="/comprar"
        />
      </div>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-24">
        <Heading
          eyebrow="Região"
          title="Onde a MIRE atende"
          text="A sede está em Engenheiro Coelho. Novas cidades aparecem aqui quando a equipe as cadastra, junto de imóveis reais."
        />
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {data.locations.map((location) => (
            <li key={location.id} className="border border-line bg-white p-7">
              <p className="text-[11px] uppercase tracking-[0.22em] text-brass">{location.state}</p>
              <h3 className="mt-3 font-serif text-4xl font-light">{location.city}</h3>
              {location.note ? <p className="mt-4 max-w-xl text-sm leading-6 text-muted">{location.note}</p> : null}
              <Link href={`/comprar?cidade=${encodeURIComponent(location.city)}`} className="mt-6 inline-block text-[12px] uppercase tracking-[0.16em]">
                Ver imóveis
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-paper-2">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 md:py-24 lg:grid-cols-2">
          <div className="relative aspect-[4/5] bg-ink sm:aspect-[5/4]">
            <Image src={data.settings.aboutImage} alt="Imagem ilustrativa de arquitetura, usada na apresentação institucional." fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <Heading eyebrow="A MIRE" title={data.settings.aboutTitle} />
            <div className="mt-6 space-y-4 text-base leading-7 text-ink/80">
              {data.settings.aboutText.split("\n").filter(Boolean).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <Link href="/sobre" className={`${secondaryButton} mt-8`}>Conhecer a MIRE</Link>
          </div>
        </div>
        <ul className="mx-auto grid max-w-7xl gap-px bg-line px-5 pb-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 md:pb-24">
          {data.settings.services.map((service) => (
            <li key={service.title} className="bg-paper-2 p-6">
              <h3 className="font-serif text-2xl font-light">{service.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{service.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
          <h2 className="max-w-3xl font-serif text-4xl font-light leading-tight md:text-6xl">{data.settings.ctaTitle}</h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-paper/70">{data.settings.ctaText}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/comprar" className="inline-flex h-12 items-center justify-center bg-paper px-5 text-[12px] uppercase tracking-[0.16em] text-ink">Encontrar imóvel</Link>
            <Link href="/anunciar" className={lightButton}>Anunciar meu imóvel</Link>
            <a href={generalWhatsApp(data.settings)} target="_blank" rel="noopener noreferrer" className={lightButton}>Falar com a MIRE</a>
          </div>
        </div>
      </section>
    </>
  );
}
