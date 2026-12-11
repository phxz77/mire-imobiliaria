import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.28em] text-brass">404</p>
      <h1 className="mt-3 font-serif text-5xl font-light">Página não encontrada.</h1>
      <p className="mt-4 text-muted">O endereço não existe ou o imóvel saiu da vitrine.</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center bg-ink px-5 text-[12px] uppercase tracking-[0.16em] text-paper">
        Voltar ao início
      </Link>
    </div>
  );
}
