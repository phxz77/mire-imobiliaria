import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/public-forms";
import { getPublicShell } from "@/lib/queries";
import { formatPhone } from "@/lib/format";
import { generalWhatsApp, mapsSearchUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com a MIRE Imobiliária em Engenheiro Coelho – SP pelo WhatsApp, telefone, e-mail ou formulário.",
  alternates: { canonical: "/contato" },
};

export default async function Page() {
  const { settings } = await getPublicShell();
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:py-16">
      <div>
        <p className="text-[11px] uppercase tracking-[0.28em] text-brass">Contato</p>
        <h1 className="mt-3 font-serif text-5xl font-light">Fale com a MIRE.</h1>
        <p className="mt-5 max-w-md text-base leading-7 text-muted">
          O atendimento sai de {settings.city}. Use o canal que for mais simples. O retorno é feito pela equipe, sem promessa automática de prazo.
        </p>
        <ul className="mt-8 space-y-4 text-sm leading-6">
          <li><a className="underline" href={generalWhatsApp(settings)} target="_blank" rel="noopener noreferrer">WhatsApp {formatPhone(settings.whatsapp)}</a></li>
          <li><a className="underline" href={`tel:+${settings.phone}`}>Telefone {formatPhone(settings.phone)}</a></li>
          <li><a className="break-all underline" href={`mailto:${settings.email}`}>{settings.email}</a></li>
          <li>
            {settings.address}, {settings.district}<br />
            {settings.city} – {settings.state}, CEP {settings.cep}
          </li>
        </ul>
        <a className="mt-4 inline-block text-sm underline" href={mapsSearchUrl(settings)} target="_blank" rel="noopener noreferrer">Abrir endereço no mapa</a>
      </div>
      <div className="border border-line bg-white p-5 sm:p-8">
        <LeadForm />
      </div>
    </div>
  );
}
