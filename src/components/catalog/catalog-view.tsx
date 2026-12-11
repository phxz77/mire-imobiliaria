import Link from "next/link";
import { PropertyCard } from "@/components/property/property-card";
import { catalogPath } from "@/lib/query";
import { fieldClass, labelClass, primaryButton, secondaryButton } from "@/lib/ui";
import type { getCachedCatalog } from "@/lib/queries";
import type { PropertyQuery } from "@/lib/types";

type CatalogData = Awaited<ReturnType<typeof getCachedCatalog>>;

const sorts = [
  { id: "recent", label: "Mais recentes" },
  { id: "price_asc", label: "Menor preço" },
  { id: "price_desc", label: "Maior preço" },
  { id: "area_desc", label: "Maior área" },
] as const;

export function CatalogView({
  data,
  query,
  title,
  intro,
}: {
  data: CatalogData;
  query: PropertyQuery;
  title: string;
  intro: string;
}) {
  const path = query.purpose === "rent" ? "/alugar" : "/comprar";
  const neighborhoods = data.options.neighborhoods.filter((item) => !query.city || item.city.toLocaleLowerCase("pt-BR") === query.city.toLocaleLowerCase("pt-BR"));
  const hasDemo = data.page.items.some((property) => property.demo);

  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[280px_1fr] lg:py-14">
      <div>
        <details className="border border-line bg-white lg:open" open>
          <summary className="cursor-pointer list-none px-4 py-4 text-[12px] uppercase tracking-[0.16em] lg:hidden">Filtros</summary>
          <form action={path} className="grid gap-4 p-4">
            <label>
              <span className={labelClass}>Cidade</span>
              <select name="cidade" defaultValue={query.city ?? ""} className={fieldClass}>
                <option value="">Todas</option>
                {data.options.cities.map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            </label>
            <label>
              <span className={labelClass}>Bairro</span>
              <select name="bairro" defaultValue={query.neighborhood ?? ""} className={fieldClass}>
                <option value="">Todos</option>
                {neighborhoods.map((item) => <option key={`${item.city}-${item.name}`} value={item.name}>{item.name}</option>)}
              </select>
            </label>
            <label>
              <span className={labelClass}>Tipo</span>
              <select name="tipo" defaultValue={query.type ?? ""} className={fieldClass}>
                <option value="">Todos</option>
                {data.options.types.map((type) => <option key={type.id} value={type.slug}>{type.name}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className={labelClass}>Preço mín.</span>
                <input name="precoMin" inputMode="numeric" defaultValue={query.minPrice ?? ""} className={fieldClass} />
              </label>
              <label>
                <span className={labelClass}>Preço máx.</span>
                <input name="precoMax" inputMode="numeric" defaultValue={query.maxPrice ?? ""} className={fieldClass} />
              </label>
              <label>
                <span className={labelClass}>Quartos</span>
                <input name="quartos" inputMode="numeric" defaultValue={query.bedrooms ?? ""} className={fieldClass} />
              </label>
              <label>
                <span className={labelClass}>Suítes</span>
                <input name="suites" inputMode="numeric" defaultValue={query.suites ?? ""} className={fieldClass} />
              </label>
              <label>
                <span className={labelClass}>Banheiros</span>
                <input name="banheiros" inputMode="numeric" defaultValue={query.bathrooms ?? ""} className={fieldClass} />
              </label>
              <label>
                <span className={labelClass}>Vagas</span>
                <input name="vagas" inputMode="numeric" defaultValue={query.parking ?? ""} className={fieldClass} />
              </label>
              <label>
                <span className={labelClass}>Área mín.</span>
                <input name="areaMin" inputMode="numeric" defaultValue={query.minArea ?? ""} className={fieldClass} />
              </label>
              <label>
                <span className={labelClass}>Área máx.</span>
                <input name="areaMax" inputMode="numeric" defaultValue={query.maxArea ?? ""} className={fieldClass} />
              </label>
            </div>
            <button className={primaryButton} type="submit">Aplicar filtros</button>
            <Link href={path} className={secondaryButton}>Limpar</Link>
          </form>
        </details>
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.28em] text-brass">{query.purpose === "rent" ? "Aluguel" : "Venda"}</p>
        <h1 className="mt-3 font-serif text-4xl font-light md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">{intro}</p>
        {hasDemo ? <p className="mt-4 text-sm text-muted">Há imóveis de demonstração neste resultado. Eles não são ofertas reais.</p> : null}
        <div className="mt-8 flex flex-col gap-4 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">{data.page.total} {data.page.total === 1 ? "imóvel" : "imóveis"}</p>
          <div className="flex flex-wrap gap-2" aria-label="Ordenação">
            {sorts.map((sort) => (
              <Link
                key={sort.id}
                href={catalogPath(query, { sort: sort.id, page: 1 })}
                className={`px-3 py-2 text-[12px] uppercase tracking-[0.12em] ${query.sort === sort.id ? "bg-ink text-paper" : "border border-line"}`}
                aria-current={query.sort === sort.id ? "true" : undefined}
              >
                {sort.label}
              </Link>
            ))}
          </div>
        </div>
        {data.page.items.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {data.page.items.map((property) => (
              <PropertyCard key={property.id} property={property} types={data.types} settings={data.settings} />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-line bg-white px-6 py-16 text-center">
            <h2 className="font-serif text-3xl font-light">Nenhum imóvel encontrado.</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">Ajuste os filtros ou fale com a MIRE para uma busca assistida.</p>
            <Link href={path} className={`${primaryButton} mt-6`}>Limpar filtros</Link>
          </div>
        )}
        {data.page.pages > 1 ? (
          <nav className="mt-10 flex items-center justify-between gap-4" aria-label="Paginação">
            {data.page.page > 1 ? (
              <Link href={catalogPath(query, { page: data.page.page - 1 })} className={secondaryButton}>Anterior</Link>
            ) : <span />}
            <p className="text-sm text-muted">Página {data.page.page} de {data.page.pages}</p>
            {data.page.page < data.page.pages ? (
              <Link href={catalogPath(query, { page: data.page.page + 1 })} className={secondaryButton}>Próxima</Link>
            ) : <span />}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export function CatalogFallback() {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-14 sm:px-8 lg:grid-cols-2">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="aspect-[4/3] animate-pulse bg-paper-2" />
      ))}
    </div>
  );
}
