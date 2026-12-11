"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { PUBLIC_TAG } from "@/lib/constants";
import { repository } from "@/lib/db";
import { cleanText, slugify } from "@/lib/format";
import type { LeadStatus, PropertyInput, SiteSettings } from "@/lib/types";
import { issueMessage, propertySchema, settingsSchema } from "@/lib/validators";

const statuses: LeadStatus[] = ["new", "in_progress", "negotiating", "done"];

function touchPublic() {
  updateTag(PUBLIC_TAG);
  refresh();
}

export async function savePropertyAction(input: PropertyInput) {
  await requireAdmin();
  const parsed = propertySchema.safeParse({
    ...input,
    state: input.state.toUpperCase(),
    features: input.features.map((feature) => cleanText(feature)).filter(Boolean),
    title: cleanText(input.title),
    description: input.description.replace(/[<>]/g, "").trim(),
    city: cleanText(input.city),
    neighborhood: cleanText(input.neighborhood),
    address: cleanText(input.address),
    code: input.code.trim().toUpperCase(),
  });
  if (!parsed.success) return { ok: false as const, message: issueMessage(parsed.error) };
  try {
    const saved = await repository().saveProperty(parsed.data);
    touchPublic();
    return { ok: true as const, message: "Imóvel salvo.", id: saved.id };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Não foi possível salvar o imóvel." };
  }
}

export async function deletePropertyAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await repository().deleteProperty(id);
  updateTag(PUBLIC_TAG);
  redirect("/admin/imoveis");
}

export async function setFlagAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const flag = String(formData.get("flag") ?? "");
  const value = formData.get("value") === "1";
  if (!id || (flag !== "published" && flag !== "featured" && flag !== "special")) return;
  await repository().setPropertyFlags(id, { [flag]: value });
  touchPublic();
}

export async function removeDemosAction() {
  await requireAdmin();
  await repository().removeDemos();
  touchPublic();
}

export async function saveSettingsAction(settings: SiteSettings) {
  await requireAdmin();
  const parsed = settingsSchema.safeParse({
    ...settings,
    state: settings.state.toUpperCase(),
    email: settings.email.toLowerCase(),
    whatsapp: settings.whatsapp.replace(/\D/g, ""),
    phone: settings.phone.replace(/\D/g, ""),
  });
  if (!parsed.success) return { ok: false as const, message: issueMessage(parsed.error) };
  await repository().saveSettings(parsed.data);
  touchPublic();
  return { ok: true as const, message: "Conteúdo atualizado." };
}

export async function saveLocationAction(formData: FormData) {
  await requireAdmin();
  const city = cleanText(String(formData.get("city") ?? ""));
  const state = cleanText(String(formData.get("state") ?? "SP")).toUpperCase();
  const note = cleanText(String(formData.get("note") ?? ""));
  const id = String(formData.get("id") ?? "");
  if (city.length < 2 || state.length !== 2) return;
  const locations = await repository().listLocations();
  const current = locations.find((location) => location.id === id);
  await repository().saveLocation({
    id: id || undefined,
    city,
    state,
    note,
    active: formData.get("active") !== "0",
    sortOrder: current?.sortOrder ?? locations.length + 1,
  });
  touchPublic();
}

export async function deleteLocationAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await repository().deleteLocation(id);
  touchPublic();
}

export async function saveTypeAction(formData: FormData) {
  await requireAdmin();
  const name = cleanText(String(formData.get("name") ?? ""));
  const id = String(formData.get("id") ?? "");
  if (name.length < 2 || !slugify(name)) return;
  const types = await repository().listTypes();
  await repository().saveType({
    id: id || undefined,
    name,
    active: true,
    sortOrder: types.length + 1,
  });
  touchPublic();
}

export async function toggleTypeAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const types = await repository().listTypes();
  const current = types.find((type) => type.id === id);
  if (!current) return;
  await repository().saveType({ id, name: current.name, active: !current.active, sortOrder: current.sortOrder });
  touchPublic();
}

export async function deleteTypeAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const message = await repository().deleteType(id);
  if (message) redirect(`/admin/tipos?erro=${encodeURIComponent(message)}`);
  touchPublic();
}

export async function updateLeadStatusAction(id: string, status: LeadStatus) {
  await requireAdmin();
  if (!statuses.includes(status)) return;
  await repository().updateLeadStatus(id, status);
  refresh();
}

export async function updateRequestStatusAction(id: string, status: LeadStatus) {
  await requireAdmin();
  if (!statuses.includes(status)) return;
  await repository().updateRequestStatus(id, status);
  refresh();
}
