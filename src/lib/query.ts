import type { FilterOptions, Location, Property, PropertyQuery, PropertyType } from "@/lib/types";
import { sameText } from "@/lib/format";

export function baseQuery(partial: Partial<PropertyQuery> = {}): PropertyQuery {
  return {
    purpose: null,
    type: null,
    city: null,
    neighborhood: null,
    minPrice: null,
    maxPrice: null,
    bedrooms: null,
    suites: null,
    bathrooms: null,
    parking: null,
    minArea: null,
    maxArea: null,
    featured: false,
    special: false,
    sort: "recent",
    page: 1,
    pageSize: 9,
    excludeDemo: false,
    ...partial,
  };
}

function numberParam(value: string | undefined) {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseCatalogQuery(
  search: Record<string, string | string[] | undefined>,
  purpose: PropertyQuery["purpose"],
): PropertyQuery {
  const read = (key: string) => {
    const value = search[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const order = read("ordem");
  const sort =
    order === "preco-asc"
      ? "price_asc"
      : order === "preco-desc"
        ? "price_desc"
        : order === "area"
          ? "area_desc"
          : "recent";

  return baseQuery({
    purpose,
    type: read("tipo") || null,
    city: read("cidade") || null,
    neighborhood: read("bairro") || null,
    minPrice: numberParam(read("precoMin")),
    maxPrice: numberParam(read("precoMax")),
    bedrooms: numberParam(read("quartos")),
    suites: numberParam(read("suites")),
    bathrooms: numberParam(read("banheiros")),
    parking: numberParam(read("vagas")),
    minArea: numberParam(read("areaMin")),
    maxArea: numberParam(read("areaMax")),
    sort,
    page: Math.max(1, numberParam(read("pagina")) ?? 1),
  });
}

export function catalogPath(query: PropertyQuery, patch: Partial<PropertyQuery> = {}) {
  const next = { ...query, ...patch };
  const path = next.purpose === "rent" ? "/alugar" : "/comprar";
  const params = new URLSearchParams();
  if (next.type) params.set("tipo", next.type);
  if (next.city) params.set("cidade", next.city);
  if (next.neighborhood) params.set("bairro", next.neighborhood);
  if (next.minPrice != null) params.set("precoMin", String(next.minPrice));
  if (next.maxPrice != null) params.set("precoMax", String(next.maxPrice));
  if (next.bedrooms) params.set("quartos", String(next.bedrooms));
  if (next.suites) params.set("suites", String(next.suites));
  if (next.bathrooms) params.set("banheiros", String(next.bathrooms));
  if (next.parking) params.set("vagas", String(next.parking));
  if (next.minArea != null) params.set("areaMin", String(next.minArea));
  if (next.maxArea != null) params.set("areaMax", String(next.maxArea));
  if (next.sort === "price_asc") params.set("ordem", "preco-asc");
  if (next.sort === "price_desc") params.set("ordem", "preco-desc");
  if (next.sort === "area_desc") params.set("ordem", "area");
  if (next.page > 1) params.set("pagina", String(next.page));
  const value = params.toString();
  return value ? `${path}?${value}` : path;
}

function matches(property: Property, query: PropertyQuery, scope: "public" | "admin") {
  if (scope === "public" && (!property.published || property.status !== "available")) return false;
  if (query.excludeDemo && property.demo) return false;
  if (query.purpose && property.purpose !== query.purpose) return false;
  if (query.type && property.typeSlug !== query.type) return false;
  if (query.city && !sameText(property.city, query.city)) return false;
  if (query.neighborhood && !sameText(property.neighborhood, query.neighborhood)) return false;
  if (query.minPrice != null && property.price < query.minPrice) return false;
  if (query.maxPrice != null && property.price > query.maxPrice) return false;
  if (query.bedrooms && property.bedrooms < query.bedrooms) return false;
  if (query.suites && property.suites < query.suites) return false;
  if (query.bathrooms && property.bathrooms < query.bathrooms) return false;
  if (query.parking && property.parking < query.parking) return false;
  if (query.minArea != null && property.area < query.minArea) return false;
  if (query.maxArea != null && property.area > query.maxArea) return false;
  if (query.featured && !property.featured) return false;
  if (query.special && !property.special) return false;
  return true;
}

export function queryProperties(properties: Property[], query: PropertyQuery, scope: "public" | "admin") {
  const filtered = properties.filter((property) => matches(property, query, scope));
  const sorted = [...filtered].sort((a, b) => {
    if (query.sort === "price_asc") return a.price - b.price;
    if (query.sort === "price_desc") return b.price - a.price;
    if (query.sort === "area_desc") return b.area - a.area;
    return b.createdAt.localeCompare(a.createdAt);
  });
  const pages = Math.max(1, Math.ceil(sorted.length / query.pageSize));
  const page = Math.min(Math.max(query.page, 1), pages);
  const start = (page - 1) * query.pageSize;
  return {
    items: sorted.slice(start, start + query.pageSize),
    total: sorted.length,
    page,
    pages,
  };
}

function uniqueText(values: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const key = value.trim().toLocaleLowerCase("pt-BR");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(value.trim());
  }
  return result.sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function buildFilterOptions(
  properties: Property[],
  locations: Location[],
  types: PropertyType[],
  purpose: PropertyQuery["purpose"],
): FilterOptions {
  const visible = properties.filter(
    (property) => property.published && property.status === "available" && (!purpose || property.purpose === purpose),
  );
  const cities = uniqueText([...locations.filter((item) => item.active).map((item) => item.city), ...visible.map((item) => item.city)]);
  const preferred = cities.findIndex((city) => sameText(city, "Engenheiro Coelho"));
  if (preferred > 0) {
    const [city] = cities.splice(preferred, 1);
    if (city) cities.unshift(city);
  }
  const neighborhoods = visible
    .filter((item) => item.neighborhood.trim())
    .map((item) => ({ city: item.city, name: item.neighborhood }))
    .filter((item, index, list) => list.findIndex((other) => sameText(other.city, item.city) && sameText(other.name, item.name)) === index)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return {
    cities,
    neighborhoods,
    types: types.filter((type) => type.active).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

export function typeName(types: PropertyType[], slug: string) {
  return types.find((type) => type.slug === slug)?.name ?? "Imóvel";
}
