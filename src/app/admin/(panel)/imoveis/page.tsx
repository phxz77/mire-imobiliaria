import Link from "next/link";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { deletePropertyAction, setFlagAction } from "@/lib/actions/admin";
import { repository } from "@/lib/db";
import { baseQuery, queryProperties, typeName } from "@/lib/query";
import { formatPrice, purposeLabel, statusLabel } from "@/lib/format";

export const instant = false;

export default async function Page() {
  const repo = repository();
  const [properties, types] = await Promise.all([repo.allProperties(), repo.listTypes()]);
  const list = queryProperties(properties, baseQuery({ pageSize: 100, sort: "recent" }), "admin");

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-4xl font-light">Imóveis</h1>
          <p className="mt-2 text-sm text-muted">{list.total} cadastros, incluindo rascunhos e demonstrações.</p>
        </div>
        <Link href="/admin/imoveis/novo" className="inline-flex h-12 items-center bg-ink px-5 text-[12px] uppercase tracking-[0.16em] text-paper">Novo imóvel</Link>
      </div>
      <ul className="mt-8 divide-y divide-line border border-line bg-white">
        {list.items.map((property) => (
          <li key={property.id} className="grid gap-4 p-4 lg:grid-cols-[1.4fr_0.8fr_auto] lg:items-center">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{property.code} · {purposeLabel(property.purpose)} · {statusLabel(property.status)}</p>
              <Link href={`/admin/imoveis/${property.id}`} className="mt-1 block font-serif text-2xl">{property.title || "Sem título"}</Link>
              <p className="text-sm text-muted">{typeName(types, property.typeSlug)} · {property.neighborhood}, {property.city} · {formatPrice(property.price, property.purpose)}</p>
              <p className="mt-1 text-xs text-muted">{property.published ? "Publicado" : "Não publicado"}{property.demo ? " · Demonstração" : ""}{property.featured ? " · Destaque" : ""}{property.special ? " · Oportunidade" : ""}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Flag id={property.id} flag="published" value={!property.published} label={property.published ? "Despublicar" : "Publicar"} />
              <Flag id={property.id} flag="featured" value={!property.featured} label={property.featured ? "Tirar destaque" : "Destacar"} />
              <Flag id={property.id} flag="special" value={!property.special} label={property.special ? "Tirar oportunidade" : "Oportunidade"} />
            </div>
            <form action={deletePropertyAction}>
              <input type="hidden" name="id" value={property.id} />
              <ConfirmSubmit label="Excluir" message={`Excluir o imóvel ${property.code}? Esta ação não pode ser desfeita.`} />
            </form>
          </li>
        ))}
        {!list.items.length ? <li className="p-8 text-sm text-muted">Nenhum imóvel cadastrado.</li> : null}
      </ul>
    </div>
  );
}

function Flag({ id, flag, value, label }: { id: string; flag: string; value: boolean; label: string }) {
  return (
    <form action={setFlagAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="flag" value={flag} />
      <input type="hidden" name="value" value={value ? "1" : "0"} />
      <button className="border border-line px-3 py-2 text-[12px] uppercase tracking-[0.12em]" type="submit">{label}</button>
    </form>
  );
}
