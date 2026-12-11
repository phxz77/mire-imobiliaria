import Link from "next/link";
import { StatusSelect } from "@/components/admin/status-select";
import { updateLeadStatusAction } from "@/lib/actions/admin";
import { repository } from "@/lib/db";
import { formatDate, formatPhone } from "@/lib/format";

export const instant = false;

export default async function Page() {
  const leads = await repository().listLeads();
  return (
    <div>
      <h1 className="font-serif text-4xl font-light">Leads</h1>
      <p className="mt-2 text-sm text-muted">Contatos do site e interesse em imóveis. O status fica com a equipe.</p>
      <ul className="mt-8 space-y-4">
        {leads.map((lead) => (
          <li key={lead.id} className="grid gap-3 border border-line bg-white p-4 lg:grid-cols-[1fr_220px]">
            <div className="text-sm leading-6">
              <p className="font-medium">{lead.name}</p>
              <p>{formatPhone(lead.phone)} · {lead.email}</p>
              <p>{lead.propertySlug ? <Link className="underline" href={`/imovel/${lead.propertySlug}`}>{lead.propertyLabel}</Link> : lead.propertyLabel || "Contato geral"}</p>
              {lead.message ? <p className="text-muted">{lead.message}</p> : null}
              <p className="text-xs text-muted">{formatDate(lead.createdAt)}</p>
            </div>
            <StatusSelect id={lead.id} status={lead.status} action={updateLeadStatusAction} />
          </li>
        ))}
        {!leads.length ? <li className="border border-dashed border-line p-8 text-sm text-muted">Nenhum lead recebido.</li> : null}
      </ul>
    </div>
  );
}
