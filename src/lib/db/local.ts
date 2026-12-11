import "server-only";
import fs from "fs";
import path from "path";
import { seedDatabase } from "@/lib/db/seed";
import type {
  Database,
  LeadInput,
  LeadStatus,
  ListingRequestInput,
  Location,
  Property,
  PropertyInput,
  PropertyType,
  SiteSettings,
} from "@/lib/types";
import { nextPropertyCode, slugify } from "@/lib/format";

const file = path.join(process.cwd(), "data", "db.json");
let queue: Promise<unknown> = Promise.resolve();

function read(): Database {
  try {
    if (!fs.existsSync(file)) return seedDatabase();
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Database;
    if (!parsed?.properties || !parsed.settings || !parsed.types) return seedDatabase();
    return parsed;
  } catch {
    return seedDatabase();
  }
}

function write(db: Database) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(db, null, 2));
  fs.renameSync(temporary, file);
}

function update<T>(fn: (db: Database) => T) {
  const run = queue.then(() => {
    const db = read();
    const result = fn(db);
    write(db);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function stamp() {
  return new Date().toISOString();
}

function normalizeImages(input: PropertyInput["images"], propertyId: string) {
  const images = input.slice(0, 12).map((image, index) => ({
    id: `${propertyId}-img-${index + 1}`,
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

function uniqueSlug(db: Database, base: string, ignoreId?: string) {
  let slug = base || "imovel";
  let suffix = 2;
  const taken = (value: string) => db.properties.some((property) => property.slug === value && property.id !== ignoreId);
  while (taken(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export function localRepository() {
  return {
    async allProperties() {
      return read().properties;
    },
    async getSettings() {
      return read().settings;
    },
    async saveSettings(settings: SiteSettings) {
      await update((db) => {
        db.settings = settings;
      });
    },
    async listLocations() {
      return [...read().locations].sort((a, b) => a.sortOrder - b.sortOrder);
    },
    async saveLocation(input: Omit<Location, "id"> & { id?: string }) {
      await update((db) => {
        if (input.id) {
          db.locations = db.locations.map((item) => (item.id === input.id ? { ...item, ...input, id: input.id } : item));
          return;
        }
        db.locations.push({ ...input, id: crypto.randomUUID() });
      });
    },
    async deleteLocation(id: string) {
      await update((db) => {
        db.locations = db.locations.filter((item) => item.id !== id);
      });
    },
    async listTypes() {
      return [...read().types].sort((a, b) => a.sortOrder - b.sortOrder);
    },
    async saveType(input: Omit<PropertyType, "id" | "slug"> & { id?: string; name: string }) {
      await update((db) => {
        if (input.id) {
          db.types = db.types.map((item) => (item.id === input.id ? { ...item, name: input.name, active: input.active, sortOrder: input.sortOrder } : item));
          return;
        }
        const base = slugify(input.name) || "tipo";
        let slug = base;
        let suffix = 2;
        while (db.types.some((item) => item.slug === slug)) {
          slug = `${base}-${suffix}`;
          suffix += 1;
        }
        db.types.push({ id: crypto.randomUUID(), slug, name: input.name, active: input.active, sortOrder: input.sortOrder });
      });
    },
    async deleteType(id: string) {
      const db = read();
      const type = db.types.find((item) => item.id === id);
      if (!type) return "Tipo não encontrado.";
      if (db.properties.some((property) => property.typeSlug === type.slug)) {
        return "Este tipo está em uso e não pode ser excluído.";
      }
      await update((draft) => {
        draft.types = draft.types.filter((item) => item.id !== id);
      });
      return null;
    },
    async getPropertyById(id: string) {
      return read().properties.find((property) => property.id === id) ?? null;
    },
    async saveProperty(input: PropertyInput) {
      return update((db) => {
        const now = stamp();
        const current = input.id ? db.properties.find((property) => property.id === input.id) : undefined;
        const id = current?.id ?? crypto.randomUUID();
        const code = input.code.trim() || nextPropertyCode(db.properties.map((property) => property.code));
        if (db.properties.some((property) => property.code.toLowerCase() === code.toLowerCase() && property.id !== id)) {
          throw new Error("Já existe um imóvel com este código.");
        }
        const slug = current?.slug ?? uniqueSlug(db, slugify(`${input.title}-${code}`), id);
        const property: Property = {
          id,
          code,
          slug,
          title: input.title,
          description: input.description,
          purpose: input.purpose,
          status: input.status,
          typeSlug: input.typeSlug,
          price: input.price,
          condoFee: input.condoFee,
          iptu: input.iptu,
          city: input.city,
          neighborhood: input.neighborhood,
          state: input.state.toUpperCase(),
          address: input.address.trim() ? input.address.trim() : null,
          showAddress: input.showAddress && Boolean(input.address.trim()),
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
          features: input.features,
          images: normalizeImages(input.images, id),
          createdAt: current?.createdAt ?? now,
          updatedAt: now,
        };
        if (!db.types.some((type) => type.slug === property.typeSlug)) {
          throw new Error("Escolha um tipo de imóvel cadastrado.");
        }
        db.properties = current ? db.properties.map((item) => (item.id === id ? property : item)) : [property, ...db.properties];
        return property;
      });
    },
    async deleteProperty(id: string) {
      await update((db) => {
        db.properties = db.properties.filter((property) => property.id !== id);
        db.favorites = db.favorites.filter((favorite) => favorite.propertyId !== id);
        db.leads = db.leads.map((lead) => (lead.propertyId === id ? { ...lead, propertyId: null, propertySlug: null } : lead));
      });
    },
    async setPropertyFlags(id: string, patch: Partial<Pick<Property, "published" | "featured" | "special">>) {
      await update((db) => {
        db.properties = db.properties.map((property) =>
          property.id === id ? { ...property, ...patch, updatedAt: stamp() } : property,
        );
      });
    },
    async nextCode() {
      return nextPropertyCode(read().properties.map((property) => property.code));
    },
    async removeDemos() {
      return update((db) => {
        const removed = db.properties.filter((property) => property.demo).length;
        const ids = new Set(db.properties.filter((property) => property.demo).map((property) => property.id));
        db.properties = db.properties.filter((property) => !property.demo);
        db.favorites = db.favorites.filter((favorite) => !ids.has(favorite.propertyId));
        return removed;
      });
    },
    async createLead(input: LeadInput) {
      await update((db) => {
        const property = input.propertyId ? db.properties.find((item) => item.id === input.propertyId) : undefined;
        db.leads.unshift({
          id: crypto.randomUUID(),
          name: input.name,
          phone: input.phone,
          email: input.email,
          message: input.message,
          propertyId: property?.id ?? null,
          propertyLabel: property ? `${property.code} · ${property.title}` : "",
          propertySlug: property?.slug ?? null,
          status: "new",
          createdAt: stamp(),
        });
      });
    },
    async listLeads() {
      return read().leads;
    },
    async updateLeadStatus(id: string, status: LeadStatus) {
      await update((db) => {
        db.leads = db.leads.map((lead) => (lead.id === id ? { ...lead, status } : lead));
      });
    },
    async createRequest(input: ListingRequestInput) {
      await update((db) => {
        db.requests.unshift({
          id: crypto.randomUUID(),
          name: input.name,
          phone: input.phone,
          email: input.email,
          propertyType: input.propertyType,
          city: input.city,
          neighborhood: input.neighborhood,
          purpose: input.purpose,
          expectedPrice: input.expectedPrice,
          description: input.description,
          images: input.images,
          status: "new",
          createdAt: stamp(),
        });
      });
    },
    async listRequests() {
      return read().requests;
    },
    async updateRequestStatus(id: string, status: LeadStatus) {
      await update((db) => {
        db.requests = db.requests.map((request) => (request.id === id ? { ...request, status } : request));
      });
    },
    async dashboard() {
      const db = read();
      return {
        total: db.properties.length,
        sale: db.properties.filter((property) => property.purpose === "sale" && property.status === "available").length,
        rent: db.properties.filter((property) => property.purpose === "rent" && property.status === "available").length,
        sold: db.properties.filter((property) => property.status === "sold").length,
        rented: db.properties.filter((property) => property.status === "rented").length,
        featured: db.properties.filter((property) => property.featured).length,
        leads: db.leads.length,
        requests: db.requests.length,
        recentLeads: db.leads.slice(0, 6),
      };
    },
    async favoriteIds(visitorId: string) {
      return read()
        .favorites.filter((favorite) => favorite.visitorId === visitorId)
        .map((favorite) => favorite.propertyId);
    },
    async toggleFavorite(visitorId: string, propertyId: string) {
      return update((db) => {
        const exists = db.favorites.some((favorite) => favorite.visitorId === visitorId && favorite.propertyId === propertyId);
        db.favorites = exists
          ? db.favorites.filter((favorite) => !(favorite.visitorId === visitorId && favorite.propertyId === propertyId))
          : [...db.favorites, { visitorId, propertyId, createdAt: stamp() }];
        return db.favorites.filter((favorite) => favorite.visitorId === visitorId).map((favorite) => favorite.propertyId);
      });
    },
  };
}

export type Repository = ReturnType<typeof localRepository>;
