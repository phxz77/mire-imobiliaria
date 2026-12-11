import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/constants";
import { repository } from "@/lib/db";
import { baseQuery, buildFilterOptions, queryProperties } from "@/lib/query";
import type { PropertyQuery } from "@/lib/types";

async function loadCatalogSource() {
  const repo = repository();
  const [properties, locations, types, settings] = await Promise.all([
    repo.allProperties(),
    repo.listLocations(),
    repo.listTypes(),
    repo.getSettings(),
  ]);
  return { properties, locations, types, settings };
}

export async function getPublicShell() {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  const data = await loadCatalogSource();
  return {
    settings: data.settings,
    locations: data.locations.filter((location) => location.active).sort((a, b) => a.sortOrder - b.sortOrder),
    types: data.types.filter((type) => type.active).sort((a, b) => a.sortOrder - b.sortOrder),
    hasDemo: data.properties.some((property) => property.demo && property.published && property.status === "available"),
  };
}

export async function getCachedHome() {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  const data = await loadCatalogSource();
  const search = (partial: Partial<PropertyQuery>) => queryProperties(data.properties, baseQuery(partial), "public");
  return {
    settings: data.settings,
    locations: data.locations.filter((location) => location.active).sort((a, b) => a.sortOrder - b.sortOrder),
    types: data.types.filter((type) => type.active).sort((a, b) => a.sortOrder - b.sortOrder),
    sale: search({ purpose: "sale", featured: true, pageSize: 3 }),
    rent: search({ purpose: "rent", featured: true, pageSize: 3 }),
    recent: search({ pageSize: 3 }),
    special: search({ special: true, pageSize: 3 }),
    options: buildFilterOptions(data.properties, data.locations, data.types, null),
    hasDemo: data.properties.some((property) => property.demo && property.published && property.status === "available"),
  };
}

export async function getCachedCatalog(query: PropertyQuery) {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  const data = await loadCatalogSource();
  return {
    page: queryProperties(data.properties, query, "public"),
    options: buildFilterOptions(data.properties, data.locations, data.types, query.purpose),
    settings: data.settings,
    types: data.types,
  };
}

export async function getCachedProperty(slug: string) {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  const data = await loadCatalogSource();
  return {
    property:
      data.properties.find((item) => item.slug === slug && item.published && item.status === "available") ?? null,
    settings: data.settings,
    types: data.types,
    related: queryProperties(
      data.properties.filter((item) => item.slug !== slug),
      baseQuery({ pageSize: 3 }),
      "public",
    ).items,
  };
}

export async function getCachedSlugs() {
  "use cache";
  cacheTag(PUBLIC_TAG);
  cacheLife("minutes");
  const properties = await repository().allProperties();
  return properties
    .filter((property) => property.published && property.status === "available")
    .map((property) => ({ slug: property.slug, updatedAt: property.updatedAt, demo: property.demo }));
}
