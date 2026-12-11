import { deleteLocationAction, saveLocationAction } from "@/lib/actions/admin";
import { repository } from "@/lib/db";
import { fieldClass, labelClass, primaryButton, secondaryButton } from "@/lib/ui";

export const instant = false;

export default async function Page() {
  const locations = await repository().listLocations();
  return (
    <div>
      <h1 className="font-serif text-4xl font-light">Localidades</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Cadastre as cidades em que a MIRE realmente atende. A página inicial mostra apenas as localidades ativas.</p>
      <form action={saveLocationAction} className="mt-8 grid gap-4 border border-line bg-white p-5 md:grid-cols-4">
        <label><span className={labelClass}>Cidade</span><input name="city" required className={fieldClass} /></label>
        <label><span className={labelClass}>UF</span><input name="state" required defaultValue="SP" maxLength={2} className={fieldClass} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Nota</span><input name="note" className={fieldClass} /></label>
        <button className={primaryButton} type="submit">Adicionar</button>
      </form>
      <ul className="mt-6 divide-y divide-line border border-line bg-white">
        {locations.map((location) => (
          <li key={location.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-serif text-2xl">{location.city} – {location.state}</p>
              <p className="text-sm text-muted">{location.note || "Sem nota."} {location.active ? "" : "· Oculta no site"}</p>
            </div>
            <div className="flex gap-2">
              <form action={saveLocationAction}>
                <input type="hidden" name="id" value={location.id} />
                <input type="hidden" name="city" value={location.city} />
                <input type="hidden" name="state" value={location.state} />
                <input type="hidden" name="note" value={location.note} />
                <input type="hidden" name="active" value={location.active ? "0" : "1"} />
                <button className={secondaryButton} type="submit">{location.active ? "Ocultar" : "Mostrar"}</button>
              </form>
              <form action={deleteLocationAction}>
                <input type="hidden" name="id" value={location.id} />
                <button className="h-12 px-4 text-sm text-danger" type="submit">Excluir</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
