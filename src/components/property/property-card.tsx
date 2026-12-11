import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, CarFront, Ruler } from "lucide-react";
import { FavoriteButton } from "@/components/property/favorites";
import { countLabel, coverOf, formatArea, formatPrice, purposeLabel } from "@/lib/format";
import { propertyWhatsApp } from "@/lib/whatsapp";
import { typeName } from "@/lib/query";
import type { Property, PropertyType, SiteSettings } from "@/lib/types";

export function PropertyCard({
  property,
  types,
  settings,
}: {
  property: Property;
  types: PropertyType[];
  settings: SiteSettings;
}) {
  const cover = coverOf(property);
  return (
    <article className="group flex h-full flex-col border border-line bg-white shadow-[0_18px_50px_-36px_rgba(20,19,17,0.45)]">
      <Link href={`/imovel/${property.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-ink">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt || property.title}
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-serif text-2xl tracking-[0.2em] text-paper">MIRE</span>
        )}
        <span className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="bg-paper px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-ink">{purposeLabel(property.purpose)}</span>
          {property.demo && <span className="bg-brass px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-ink">Demonstração</span>}
          {property.special && <span className="bg-ink px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-paper">Oportunidade</span>}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
          {typeName(types, property.typeSlug)} · {property.code}
        </p>
        <h3 className="mt-2 font-serif text-2xl font-light leading-tight">
          <Link href={`/imovel/${property.slug}`}>{property.title}</Link>
        </h3>
        <p className="mt-2 text-sm text-muted">
          {property.neighborhood} · {property.city}
        </p>
        <p className="mt-4 font-serif text-2xl">{formatPrice(property.price, property.purpose)}</p>
        <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-ink/80">
          <li className="flex items-center gap-2"><BedDouble className="h-4 w-4" aria-hidden /> {countLabel(property.bedrooms, "quarto", "quartos")}</li>
          <li className="flex items-center gap-2"><Bath className="h-4 w-4" aria-hidden /> {countLabel(property.bathrooms, "banheiro", "banheiros")}</li>
          <li className="flex items-center gap-2"><CarFront className="h-4 w-4" aria-hidden /> {countLabel(property.parking, "vaga", "vagas")}</li>
          <li className="flex items-center gap-2"><Ruler className="h-4 w-4" aria-hidden /> {formatArea(property.area)}</li>
        </ul>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <Link href={`/imovel/${property.slug}`} className="text-[12px] uppercase tracking-[0.16em]">
            Ver detalhes
          </Link>
          <div className="flex items-center gap-2">
            <a
              href={propertyWhatsApp(settings, property)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Falar sobre ${property.code} no WhatsApp`}
              className="inline-flex h-11 items-center border border-line px-3 text-[11px] uppercase tracking-[0.14em] hover:border-ink"
            >
              WhatsApp
            </a>
            <FavoriteButton propertyId={property.id} />
          </div>
        </div>
      </div>
    </article>
  );
}
