import type { LeadStatus, PropertyStatus, Purpose } from "@/lib/types";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatPrice(value: number, purpose?: Purpose) {
  const money = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
  return purpose === "rent" ? `${money}/mês` : money;
}

export function formatArea(value: number) {
  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(value)} m²`;
}

export function formatDate(iso: string) {
  const date = iso.slice(0, 10);
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  const local = digits.startsWith("55") && digits.length > 11 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return value;
}

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function parseMoney(value: string) {
  const clean = value.trim();
  if (!clean) return null;
  const normalized = clean.includes(",") ? clean.replace(/\./g, "").replace(",", ".") : clean;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

export function purposeLabel(purpose: Purpose) {
  return purpose === "rent" ? "Aluguel" : "Venda";
}

export function statusLabel(status: PropertyStatus) {
  const labels: Record<PropertyStatus, string> = {
    available: "Disponível",
    reserved: "Reservado",
    sold: "Vendido",
    rented: "Alugado",
  };
  return labels[status];
}

export function leadStatusLabel(status: LeadStatus) {
  const labels: Record<LeadStatus, string> = {
    new: "Novo",
    in_progress: "Em atendimento",
    negotiating: "Em negociação",
    done: "Concluído",
  };
  return labels[status];
}

export function countLabel(value: number, singular: string, plural: string) {
  return `${value} ${value === 1 ? singular : plural}`;
}

export function coverOf(property: { images: { url: string; alt: string; isCover: boolean; sortOrder: number }[] }) {
  const ordered = [...property.images].sort((a, b) => a.sortOrder - b.sortOrder);
  return ordered.find((image) => image.isCover) ?? ordered[0] ?? null;
}

export function sameText(a: string, b: string) {
  return a.trim().toLocaleLowerCase("pt-BR") === b.trim().toLocaleLowerCase("pt-BR");
}

export function cleanText(value: string) {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function nextPropertyCode(codes: string[]) {
  let max = 0;
  for (const code of codes) {
    const value = Number(code.replace(/\D/g, ""));
    if (Number.isFinite(value)) max = Math.max(max, value);
  }
  return `MIRE-${String(max + 1).padStart(4, "0")}`;
}
