import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/format";
import { getCachedSlugs } from "@/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticRoutes = ["", "/comprar", "/alugar", "/anunciar", "/sobre", "/contato", "/privacidade"].map((path) => ({
    url: `${base}${path || "/"}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
  const properties = await getCachedSlugs();
  const listings = properties
    .filter((property) => !property.demo)
    .map((property) => ({
      url: `${base}/imovel/${property.slug}`,
      lastModified: property.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  return [...staticRoutes, ...listings];
}
