import { deleteTypeAction, saveTypeAction, toggleTypeAction } from "@/lib/actions/admin";
import { repository } from "@/lib/db";
import { fieldClass, labelClass, primaryButton } from "@/lib/ui";

export const instant = false;

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const error = typeof params.erro === "string" ? params.erro : "";
  const types = await repository().listTypes();
  return (
    <div>
      <h1 className="font-serif text-4xl font-light">Tipos de imóvel</h1>
      <p className="mt-2 text-sm text-muted">A lista aparece na busca e no cadastro. Um tipo em uso não pode ser excluído.</p>
      {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}
      <form action={saveTypeAction} className="mt-8 flex flex-col gap-4 border border-line bg-white p-5 sm:flex-row sm:items-end">
        <label className="flex-1"><span className={labelClass}>Novo tipo</span><input name="name" required className={fieldClass} /></label>
        <button className={primaryButton} type="submit">Adicionar</button>
      </form>
      <ul className="mt-6 divide-y divide-line border border-line bg-white">
        {types.map((type) => (
          <li key={type.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-serif text-2xl">{type.name}</p>
              <p className="text-xs text-muted">{type.slug} · {type.active ? "Ativo" : "Oculto"}</p>
            </div>
            <div className="flex gap-2">
              <form action={toggleTypeAction}>
                <input type="hidden" name="id" value={type.id} />
                <button className="h-12 border border-line px-4 text-sm" type="submit">{type.active ? "Ocultar" : "Ativar"}</button>
              </form>
              <form action={deleteTypeAction}>
                <input type="hidden" name="id" value={type.id} />
                <button className="h-12 px-4 text-sm text-danger" type="submit">Excluir</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
