import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const links = [
  { href: "/admin", label: "Painel" },
  { href: "/admin/imoveis", label: "Imóveis" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/anuncios", label: "Anúncios recebidos" },
  { href: "/admin/conteudo", label: "Conteúdo" },
  { href: "/admin/localidades", label: "Localidades" },
  { href: "/admin/tipos", label: "Tipos de imóvel" },
];

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-ink text-paper lg:min-h-screen">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/admin" aria-label="Painel MIRE">
            <Logo tone="light" />
          </Link>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:block lg:space-y-1 lg:px-3" aria-label="Administração">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="block whitespace-nowrap px-3 py-3 text-sm text-paper/80 hover:bg-white/5 hover:text-paper">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-white/10 px-5 py-5 text-xs text-paper/60 lg:block">
          <p className="break-all">{email}</p>
          <div className="mt-4 flex gap-4">
            <Link href="/" className="underline">Ver site</Link>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="underline">Sair</button>
            </form>
          </div>
        </div>
      </aside>
      <div>
        <div className="flex items-center justify-between border-b border-line px-5 py-3 text-sm lg:hidden">
          <span className="truncate text-muted">{email}</span>
          <form action="/api/auth/logout" method="post">
            <button type="submit">Sair</button>
          </form>
        </div>
        <div className="px-5 py-6 sm:px-8">{children}</div>
      </div>
    </div>
  );
}
