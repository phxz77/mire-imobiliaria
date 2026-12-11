import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import type { Repository } from "@/lib/db/local";
import type {
  Lead,
  LeadInput,
  LeadStatus,
  ListingRequest,
  ListingRequestInput,
  Location,
  Property,
  PropertyImage,
  PropertyInput,
  PropertyStatus,
  PropertyType,
  Purpose,
  SiteSettings,
} from "@/lib/types";
import { nextPropertyCode, slugify } from "@/lib/format";

type ImageRow = { id: string; url: string; alt: string | null; is_cover: boolean; sort_order: number };
type FeatureRow = { label: string; sort_order: number };
type PropertyRow = {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string;
  purpose: Purpose;
  status: PropertyStatus;
  type_slug: string;
  price: number | string;
  condo_fee: number | string | null;
  iptu: number | string | null;
  city: string;
  neighborhood: string;
  state: string;
  address: string | null;
  show_address: boolean;
  lat: number | null;
  lng: number | null;
  area: number | string;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  featured: boolean;
  special: boolean;
  published: boolean;
  demo: boolean;
  created_at: string;
  updated_at: string;
  property_images: ImageRow[] | null;
  property_features: FeatureRow[] | null;
};

const propertySelect = `
  id, code, slug, title, description, purpose, status, type_slug, price, condo_fee, iptu,
  city, neighborhood, state, address, show_address, lat, lng, area, bedrooms, suites,
  bathrooms, parking, featured, special, published, demo, created_at, updated_at,
  property_images (id, url, alt, is_cover, sort_order),
  property_features (label, sort_order)
`;

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase não configurado.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function fail(error: { message: string } | null) {
  if (!error) return;
  if (/does not exist|schema cache/i.test(error.message)) {
    throw new Error("O Supabase ainda não tem as tabelas da MIRE. Execute supabase/schema.sql no SQL Editor.");
  }
  throw new Error(error.message);
}

function num(value: number | string | null | undefined) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function mapProperty(row: PropertyRow): Property {
  const images = [...(row.property_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt || "Foto do imóvel",
      isCover: image.is_cover,
      sortOrder: image.sort_order,
    }));
  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    title: row.title,
    description: row.description,
    purpose: row.purpose,
    status: row.status,
    typeSlug: row.type_slug,
    price: num(row.price) ?? 0,
    condoFee: num(row.condo_fee),
    iptu: num(row.iptu),
    city: row.city,
    neighborhood: row.neighborhood,
    state: row.state,
    address: row.address,
    showAddress: row.show_address,
    lat: row.lat,
    lng: row.lng,
    area: num(row.area) ?? 0,
    bedrooms: row.bedrooms,
    suites: row.suites,
    bathrooms: row.bathrooms,
    parking: row.parking,
    featured: row.featured,
    special: row.special,
    published: row.published,
    demo: row.demo,
    features: [...(row.property_features ?? [])].sort((a, b) => a.sort_order - b.sort_order).map((feature) => feature.label),
    images,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function uniqueSlug(db: SupabaseClient, base: string, ignoreId?: string) {
  let slug = base || "imovel";
  let suffix = 2;
  while (true) {
    const { data, error } = await db.from("properties").select("id").eq("slug", slug).maybeSingle();
    fail(error);
    if (!data || data.id === ignoreId) return slug;
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
}

function normalizeImages(input: PropertyInput["images"]): PropertyImage[] {
  const images = input.slice(0, 12).map((image, index) => ({
    id: crypto.randomUUID(),
    url: image.url,
    alt: image.alt || "Foto do imóvel",
    isCover: image.isCover,
    sortOrder: index,
  }));
  if (images.length && !images.some((image) => image.isCover)) images[0]!.isCover = true;
  if (images.filter((image) => image.isCover).length > 1) {
    let seen = false;
    for (const image of images) {
      if (image.isCover && seen) image.isCover = false;
      if (image.isCover) seen = true;
    }
  }
  return images;
}

export function supabaseRepository(): Repository {
  const db = client();
  return {
    async allProperties() {
      const { data, error } = await db.from("properties").select(propertySelect).order("created_at", { ascending: false });
      fail(error);
      return ((data ?? []) as PropertyRow[]).map(mapProperty);
    },
    async getSettings() {
      const { data, error } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
      fail(error);
      return (data?.data as SiteSettings | undefined) ?? DEFAULT_SETTINGS;
    },
    async saveSettings(settings) {
      const { error } = await db.from("site_settings").upsert({ id: 1, data: settings });
      fail(error);
    },
    async listLocations() {
      const { data, error } = await db.from("locations").select("id, city, state, note, active, sort_order").order("sort_order");
      fail(error);
      return (data ?? []).map((item) => ({
        id: item.id as string,
        city: item.city as string,
        state: item.state as string,
        note: (item.note as string) ?? "",
        active: Boolean(item.active),
        sortOrder: Number(item.sort_order ?? 0),
      }));
    },
    async saveLocation(input) {
      const payload = {
        city: input.city,
        state: input.state.toUpperCase(),
        note: input.note,
        active: input.active,
        sort_order: input.sortOrder,
      };
      const { error } = input.id
        ? await db.from("locations").update(payload).eq("id", input.id)
        : await db.from("locations").insert(payload);
      fail(error);
    },
    async deleteLocation(id) {
      const { error } = await db.from("locations").delete().eq("id", id);
      fail(error);
    },
    async listTypes() {
      const { data, error } = await db.from("property_types").select("id, slug, name, active, sort_order").order("sort_order");
      fail(error);
      return (data ?? []).map((item) => ({
        id: item.id as string,
        slug: item.slug as string,
        name: item.name as string,
        active: Boolean(item.active),
        sortOrder: Number(item.sort_order ?? 0),
      }));
    },
    async saveType(input) {
      if (input.id) {
        const { error } = await db
          .from("property_types")
          .update({ name: input.name, active: input.active, sort_order: input.sortOrder })
          .eq("id", input.id);
        fail(error);
        return;
      }
      const types = await this.listTypes();
      const base = slugify(input.name) || "tipo";
      let slug = base;
      let suffix = 2;
      while (types.some((type) => type.slug === slug)) {
        slug = `${base}-${suffix}`;
        suffix += 1;
      }
      const { error } = await db.from("property_types").insert({ slug, name: input.name, active: input.active, sort_order: input.sortOrder });
      fail(error);
    },
    async deleteType(id) {
      const types = await this.listTypes();
      const type = types.find((item) => item.id === id);
      if (!type) return "Tipo não encontrado.";
      const { data, error } = await db.from("properties").select("id").eq("type_slug", type.slug).limit(1);
      fail(error);
      if (data && data.length) return "Este tipo está em uso e não pode ser excluído.";
      const removed = await db.from("property_types").delete().eq("id", id);
      fail(removed.error);
      return null;
    },
    async getPropertyById(id) {
      const { data, error } = await db.from("properties").select(propertySelect).eq("id", id).maybeSingle();
      fail(error);
      return data ? mapProperty(data as PropertyRow) : null;
    },
    async saveProperty(input: PropertyInput) {
      const current = input.id ? await this.getPropertyById(input.id) : null;
      const id = current?.id ?? crypto.randomUUID();
      const codes = (await db.from("properties").select("code")).data ?? [];
      const code = input.code.trim() || nextPropertyCode(codes.map((item) => String(item.code)));
      const duplicated = await db.from("properties").select("id").ilike("code", code).maybeSingle();
      fail(duplicated.error);
      if (duplicated.data && duplicated.data.id !== id) throw new Error("Já existe um imóvel com este código.");
      const slug = current?.slug ?? (await uniqueSlug(db, slugify(`${input.title}-${code}`), id));
      const now = new Date().toISOString();
      const row = {
        code,
        slug,
        title: input.title,
        description: input.description,
        purpose: input.purpose,
        status: input.status,
        type_slug: input.typeSlug,
        price: input.price,
        condo_fee: input.condoFee,
        iptu: input.iptu,
        city: input.city,
        neighborhood: input.neighborhood,
        state: input.state.toUpperCase(),
        address: input.address.trim() || null,
        show_address: input.showAddress && Boolean(input.address.trim()),
        lat: input.lat,
        lng: input.lng,
        area: input.area,
        bedrooms: input.bedrooms,
        suites: input.suites,
        bathrooms: input.bathrooms,
        parking: input.parking,
        featured: input.featured,
        special: input.special,
        published: input.published,
        demo: input.demo,
        updated_at: now,
      };
      const saved = current
        ? await db.from("properties").update(row).eq("id", id)
        : await db.from("properties").insert({ id, ...row, created_at: now });
      fail(saved.error);
      const images = normalizeImages(input.images);
      fail((await db.from("property_images").delete().eq("property_id", id)).error);
      if (images.length) {
        fail(
          (
            await db.from("property_images").insert(
              images.map((image) => ({
                id: image.id,
                property_id: id,
                url: image.url,
                alt: image.alt,
                is_cover: image.isCover,
                sort_order: image.sortOrder,
              })),
            )
          ).error,
        );
      }
      fail((await db.from("property_features").delete().eq("property_id", id)).error);
      if (input.features.length) {
        fail(
          (
            await db.from("property_features").insert(
              input.features.map((label, index) => ({ property_id: id, label, sort_order: index })),
            )
          ).error,
        );
      }
      const property = await this.getPropertyById(id);
      if (!property) throw new Error("Não foi possível salvar o imóvel.");
      return property;
    },
    async deleteProperty(id) {
      const { error } = await db.from("properties").delete().eq("id", id);
      fail(error);
    },
    async setPropertyFlags(id, patch) {
      const { error } = await db
        .from("properties")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", id);
      fail(error);
    },
    async nextCode() {
      const { data, error } = await db.from("properties").select("code");
      fail(error);
      return nextPropertyCode((data ?? []).map((item) => String(item.code)));
    },
    async removeDemos() {
      const { data, error } = await db.from("properties").select("id").eq("demo", true);
      fail(error);
      const ids = (data ?? []).map((item) => item.id as string);
      if (!ids.length) return 0;
      fail((await db.from("properties").delete().in("id", ids)).error);
      return ids.length;
    },
    async createLead(input: LeadInput) {
      const property = input.propertyId ? await this.getPropertyById(input.propertyId) : null;
      const { error } = await db.from("leads").insert({
        name: input.name,
        phone: input.phone,
        email: input.email,
        message: input.message,
        property_id: property?.id ?? null,
        property_label: property ? `${property.code} · ${property.title}` : "",
        property_slug: property?.slug ?? null,
        status: "new",
        consent: true,
      });
      fail(error);
    },
    async listLeads() {
      const { data, error } = await db.from("leads").select("*").order("created_at", { ascending: false });
      fail(error);
      return (data ?? []).map(mapLead);
    },
    async updateLeadStatus(id, status) {
      const { error } = await db.from("leads").update({ status }).eq("id", id);
      fail(error);
    },
    async createRequest(input: ListingRequestInput) {
      const id = crypto.randomUUID();
      const { error } = await db.from("listing_requests").insert({
        id,
        name: input.name,
        phone: input.phone,
        email: input.email,
        property_type: input.propertyType,
        city: input.city,
        neighborhood: input.neighborhood,
        purpose: input.purpose,
        expected_price: input.expectedPrice,
        description: input.description,
        status: "new",
        consent: true,
      });
      fail(error);
      if (input.images.length) {
        fail(
          (
            await db.from("listing_request_images").insert(
              input.images.map((url, index) => ({ request_id: id, url, sort_order: index })),
            )
          ).error,
        );
      }
    },
    async listRequests() {
      const { data, error } = await db
        .from("listing_requests")
        .select("*, listing_request_images(url, sort_order)")
        .order("created_at", { ascending: false });
      fail(error);
      return (data ?? []).map(mapRequest);
    },
    async updateRequestStatus(id, status) {
      const { error } = await db.from("listing_requests").update({ status }).eq("id", id);
      fail(error);
    },
    async dashboard() {
      const [properties, leadsCount, requestsCount, recent] = await Promise.all([
        db.from("properties").select("purpose, status, featured"),
        db.from("leads").select("id", { count: "exact", head: true }),
        db.from("listing_requests").select("id", { count: "exact", head: true }),
        db.from("leads").select("*").order("created_at", { ascending: false }).limit(6),
      ]);
      fail(properties.error);
      fail(leadsCount.error);
      fail(requestsCount.error);
      fail(recent.error);
      const rows = properties.data ?? [];
      return {
        total: rows.length,
        sale: rows.filter((item) => item.purpose === "sale" && item.status === "available").length,
        rent: rows.filter((item) => item.purpose === "rent" && item.status === "available").length,
        sold: rows.filter((item) => item.status === "sold").length,
        rented: rows.filter((item) => item.status === "rented").length,
        featured: rows.filter((item) => item.featured).length,
        leads: leadsCount.count ?? 0,
        requests: requestsCount.count ?? 0,
        recentLeads: (recent.data ?? []).map(mapLead),
      };
    },
    async favoriteIds(visitorId) {
      const { data, error } = await db.from("favorites").select("property_id").eq("visitor_id", visitorId);
      fail(error);
      return (data ?? []).map((item) => String(item.property_id));
    },
    async toggleFavorite(visitorId, propertyId) {
      const existing = await db.from("favorites").select("id").eq("visitor_id", visitorId).eq("property_id", propertyId).maybeSingle();
      fail(existing.error);
      if (existing.data) {
        fail((await db.from("favorites").delete().eq("id", existing.data.id)).error);
      } else {
        fail((await db.from("favorites").insert({ visitor_id: visitorId, property_id: propertyId })).error);
      }
      return this.favoriteIds(visitorId);
    },
  };
}

function mapLead(row: Record<string, unknown>): Lead {
  return {
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email),
    message: String(row.message ?? ""),
    propertyId: row.property_id ? String(row.property_id) : null,
    propertyLabel: String(row.property_label ?? ""),
    propertySlug: row.property_slug ? String(row.property_slug) : null,
    status: row.status as LeadStatus,
    createdAt: String(row.created_at),
  };
}

function mapRequest(row: Record<string, unknown>): ListingRequest {
  const images = Array.isArray(row.listing_request_images)
    ? [...(row.listing_request_images as { url: string; sort_order: number }[])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => image.url)
    : [];
  return {
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email),
    propertyType: String(row.property_type),
    city: String(row.city),
    neighborhood: String(row.neighborhood ?? ""),
    purpose: row.purpose as Purpose,
    expectedPrice: row.expected_price == null ? null : Number(row.expected_price),
    description: String(row.description ?? ""),
    images,
    status: row.status as LeadStatus,
    createdAt: String(row.created_at),
  };
}
