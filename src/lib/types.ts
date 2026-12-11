export type Purpose = "sale" | "rent";

export type PropertyStatus = "available" | "reserved" | "sold" | "rented";

export type LeadStatus = "new" | "in_progress" | "negotiating" | "done";

export type PropertyImage = {
  id: string;
  url: string;
  alt: string;
  isCover: boolean;
  sortOrder: number;
};

export type Property = {
  id: string;
  code: string;
  slug: string;
  title: string;
  description: string;
  purpose: Purpose;
  status: PropertyStatus;
  typeSlug: string;
  price: number;
  condoFee: number | null;
  iptu: number | null;
  city: string;
  neighborhood: string;
  state: string;
  address: string | null;
  showAddress: boolean;
  lat: number | null;
  lng: number | null;
  area: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  featured: boolean;
  special: boolean;
  published: boolean;
  demo: boolean;
  features: string[];
  images: PropertyImage[];
  createdAt: string;
  updatedAt: string;
};

export type PropertyInput = {
  id?: string;
  code: string;
  title: string;
  description: string;
  purpose: Purpose;
  status: PropertyStatus;
  typeSlug: string;
  price: number;
  condoFee: number | null;
  iptu: number | null;
  city: string;
  neighborhood: string;
  state: string;
  address: string;
  showAddress: boolean;
  lat: number | null;
  lng: number | null;
  area: number;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking: number;
  featured: boolean;
  special: boolean;
  published: boolean;
  demo: boolean;
  features: string[];
  images: { url: string; alt: string; isCover: boolean }[];
};

export type PropertyType = {
  id: string;
  slug: string;
  name: string;
  active: boolean;
  sortOrder: number;
};

export type Location = {
  id: string;
  city: string;
  state: string;
  note: string;
  active: boolean;
  sortOrder: number;
};

export type Banner = {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  href: string;
  active: boolean;
};

export type ServiceItem = {
  title: string;
  text: string;
};

export type SiteSettings = {
  companyName: string;
  legalName: string;
  cnpj: string;
  founded: string;
  address: string;
  district: string;
  city: string;
  state: string;
  cep: string;
  email: string;
  phone: string;
  whatsapp: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutTitle: string;
  aboutText: string;
  aboutImage: string;
  ctaTitle: string;
  ctaText: string;
  services: ServiceItem[];
  banners: Banner[];
};

export type Lead = {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  propertyId: string | null;
  propertyLabel: string;
  propertySlug: string | null;
  status: LeadStatus;
  createdAt: string;
};

export type LeadInput = {
  name: string;
  phone: string;
  email: string;
  message: string;
  propertyId: string | null;
  consent: boolean;
};

export type ListingRequest = {
  id: string;
  name: string;
  phone: string;
  email: string;
  propertyType: string;
  city: string;
  neighborhood: string;
  purpose: Purpose;
  expectedPrice: number | null;
  description: string;
  images: string[];
  status: LeadStatus;
  createdAt: string;
};

export type ListingRequestInput = {
  name: string;
  phone: string;
  email: string;
  propertyType: string;
  city: string;
  neighborhood: string;
  purpose: Purpose;
  expectedPrice: number | null;
  description: string;
  images: string[];
  consent: boolean;
};

export type Favorite = {
  visitorId: string;
  propertyId: string;
  createdAt: string;
};

export type PropertyQuery = {
  purpose: Purpose | null;
  type: string | null;
  city: string | null;
  neighborhood: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  bedrooms: number | null;
  suites: number | null;
  bathrooms: number | null;
  parking: number | null;
  minArea: number | null;
  maxArea: number | null;
  featured: boolean;
  special: boolean;
  sort: "recent" | "price_asc" | "price_desc" | "area_desc";
  page: number;
  pageSize: number;
  excludeDemo: boolean;
};

export type PropertyPage = {
  items: Property[];
  total: number;
  page: number;
  pages: number;
};

export type NeighborhoodOption = {
  city: string;
  name: string;
};

export type FilterOptions = {
  cities: string[];
  neighborhoods: NeighborhoodOption[];
  types: PropertyType[];
};

export type DashboardData = {
  total: number;
  sale: number;
  rent: number;
  sold: number;
  rented: number;
  featured: number;
  leads: number;
  requests: number;
  recentLeads: Lead[];
};

export type Database = {
  properties: Property[];
  types: PropertyType[];
  locations: Location[];
  leads: Lead[];
  requests: ListingRequest[];
  favorites: Favorite[];
  settings: SiteSettings;
};

export type ActionResult = { ok: true; message: string; id?: string } | { ok: false; message: string };
