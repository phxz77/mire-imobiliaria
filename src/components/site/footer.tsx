import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { formatPhone } from "@/lib/format";
import { generalWhatsApp, mapsSearchUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/lib/types";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo tone="light" />
          <p className="mt-6 max-w-xs text-sm leading-6 text-paper/70">
            {settings.legalName} Atuação a partir de {settings.city} – {settings.state}, desde {settings.founded}.
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-brass-2">Navegação</p>
          <ul className="mt-4 space-y-2 text-sm text-paper/80">
            <li><Link href="/comprar">Comprar</Link></li>
            <li><Link href="/alugar">Alugar</Link></li>
            <li><Link href="/anunciar">Anunciar imóvel</Link></li>
            <li><Link href="/sobre">Sobre a MIRE</Link></li>
            <li><Link href="/favoritos">Favoritos</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-brass-2">Atendimento</p>
          <ul className="mt-4 space-y-2 text-sm text-paper/80">
            <li><a href={generalWhatsApp(settings)} target="_blank" rel="noopener noreferrer">WhatsApp {formatPhone(settings.whatsapp)}</a></li>
            <li><a href={`tel:+${settings.phone}`}>Telefone {formatPhone(settings.phone)}</a></li>
            <li><a className="break-all" href={`mailto:${settings.email}`}>{settings.email}</a></li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-brass-2">Endereço</p>
          <p className="mt-4 text-sm leading-6 text-paper/80">
            {settings.address}<br />
            {settings.district}<br />
            {settings.city} – {settings.state}<br />
            CEP {settings.cep}
          </p>
          <a className="mt-3 inline-block text-sm text-brass-2" href={mapsSearchUrl(settings)} target="_blank" rel="noopener noreferrer">
            Ver no mapa
          </a>
          <p className="mt-4 text-xs text-paper/50">CNPJ {settings.cnpj}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-paper/50 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Desde {settings.founded} · {settings.companyName}</p>
          <Link href="/privacidade">Política de privacidade</Link>
        </div>
      </div>
    </footer>
  );
}
