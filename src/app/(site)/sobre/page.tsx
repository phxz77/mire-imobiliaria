import type { Metadata } from "next";
import { getPublicShell } from "@/lib/queries";
import { formatPhone } from "@/lib/format";
import { mapsSearchUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Sobre a MIRE",
  description:
    "A MIRE Imobiliária atua em compra, venda, locação, avaliação e administração de imóveis a partir de Engenheiro Coelho – SP.",
  alternates: { canonical: "/sobre" },
};

export default async function Page() {
  const { settings, locations } = await getPublicShell();
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:py-16">
      <p className="text-[11px] uppercase tracking-[0.28em] text-brass">Institucional</p>
      <h1 className="mt-3 font-serif text-5xl font-light md:text-6xl">{settings.aboutTitle}</h1>
      <div className="mt-8 space-y-4 text-lg leading-8 text-ink/85">
        {settings.aboutText.split("\n").filter(Boolean).map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>
      <dl className="mt-12 grid gap-6 border-y border-line py-8 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Razão social</dt>
          <dd className="mt-2">{settings.legalName}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">CNPJ</dt>
          <dd className="mt-2">{settings.cnpj}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Desde</dt>
          <dd className="mt-2">{settings.founded}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Sede</dt>
          <dd className="mt-2">{settings.address}, {settings.district}, {settings.city} – {settings.state}, CEP {settings.cep}</dd>
        </div>
      </dl>
      <h2 className="mt-12 font-serif text-3xl font-light">Atuação</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {settings.services.map((service) => (
          <li key={service.title} className="border border-line bg-white p-5">
            <h3 className="font-serif text-2xl">{service.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{service.text}</p>
          </li>
        ))}
      </ul>
      <h2 className="mt-12 font-serif text-3xl font-light">Localidades cadastradas</h2>
      <ul className="mt-4 space-y-3">
        {locations.map((location) => (
          <li key={location.id}>
            <strong>{location.city} – {location.state}.</strong> {location.note}
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm">
        WhatsApp {formatPhone(settings.whatsapp)} · Telefone {formatPhone(settings.phone)} · {settings.email}
      </p>
      <a className="mt-4 inline-block text-sm underline" href={mapsSearchUrl(settings)} target="_blank" rel="noopener noreferrer">Como chegar</a>
    </div>
  );
}
