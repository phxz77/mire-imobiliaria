import Link from "next/link";
import { removeDemosAction } from "@/lib/actions/admin";
import { repository } from "@/lib/db";
import { formatDate, formatPhone, leadStatusLabel } from "@/lib/format";

export const instant = false;

export default async function Page() {
  const data = await repository().dashboard();
  const hasDemo = (await repository().allProperties()).some((property) => property.demo);
  const cards = [
    ["Imóveis", data.total],
    ["Disponíveis para venda", data.sale],
    ["Disponíveis para aluguel", data.rent],
    ["Vendidos", data.sold],
    ["Alugados", data.rented],
    ["Em destaque", data.featured],
    ["Leads recebidos", data.leads],
    ["Anúncios recebidos", data.requests],
  ];

  return (
    <div>
      <h1 className="font-serif text-4xl font-light">Painel</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <article key={String(label)} className="border border-line bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</p>
            <p className="mt-3 font-serif text-4xl">{value}</p>
          </article>
        ))}
      </div>
      {hasDemo ? (
        <form action={removeDemosAction} className="mt-8 border border-brass/40 bg-[#f8f1e4] p-5">
          <p className="text-sm leading-6">A vitrine ainda tem imóveis de demonstração. Remova todos antes de divulgar o site.</p>
          <button className="mt-4 h-11 bg-ink px-4 text-[12px] uppercase tracking-[0.14em] text-paper" type="submit">Remover demonstrações</button>
        </form>
      ) : null}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl font-light">Contatos recentes</h2>
          <Link href="/admin/leads" className="text-sm underline">Ver leads</Link>
        </div>
        <ul className="mt-4 divide-y divide-line border border-line bg-white">
          {data.recentLeads.length ? data.recentLeads.map((lead) => (
            <li key={lead.id} className="grid gap-1 px-4 py-4 text-sm md:grid-cols-4">
              <span>{lead.name}</span>
              <span>{formatPhone(lead.phone)}</span>
              <span>{lead.propertyLabel || "Contato geral"}</span>
              <span className="text-muted">{leadStatusLabel(lead.status)} · {formatDate(lead.createdAt)}</span>
            </li>
          )) : <li className="px-4 py-8 text-sm text-muted">Nenhum contato recebido ainda.</li>}
        </ul>
      </section>
    </div>
  );
}
