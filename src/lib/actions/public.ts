"use server";

import { headers } from "next/headers";
import { repository } from "@/lib/db";
import { cleanText, parseMoney } from "@/lib/format";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { storeImage } from "@/lib/storage";
import type { ActionResult, Purpose } from "@/lib/types";
import { issueMessage, leadSchema, requestSchema } from "@/lib/validators";

async function limited(scope: string) {
  const headerList = await headers();
  return rateLimit(`${scope}:${clientKey(headerList.get("x-forwarded-for"))}`, 5, 10 * 60 * 1000);
}

export async function createLeadAction(_previous: ActionResult | null, formData: FormData): Promise<ActionResult> {
  if (String(formData.get("company_site") ?? "").trim()) {
    return { ok: true, message: "Mensagem enviada. A MIRE vai retornar seu contato." };
  }
  if (!(await limited("lead"))) {
    return { ok: false, message: "Muitas tentativas. Aguarde alguns minutos e tente de novo." };
  }
  const parsed = leadSchema.safeParse({
    name: cleanText(String(formData.get("name") ?? "")),
    phone: cleanText(String(formData.get("phone") ?? "")),
    email: cleanText(String(formData.get("email") ?? "")).toLowerCase(),
    message: cleanText(String(formData.get("message") ?? "")),
    propertyId: String(formData.get("propertyId") ?? "") || null,
    consent: formData.get("consent") === "sim",
  });
  if (!parsed.success) return { ok: false, message: issueMessage(parsed.error) };
  try {
    await repository().createLead(parsed.data);
  } catch {
    return { ok: false, message: "Não foi possível registrar o contato agora." };
  }
  return { ok: true, message: "Mensagem enviada. A MIRE vai retornar seu contato." };
}

export async function createListingAction(_previous: ActionResult | null, formData: FormData): Promise<ActionResult> {
  if (String(formData.get("company_site") ?? "").trim()) {
    return { ok: true, message: "Solicitação recebida. A MIRE vai analisar o imóvel antes de qualquer publicação." };
  }
  if (!(await limited("listing"))) {
    return { ok: false, message: "Muitas tentativas. Aguarde alguns minutos e tente de novo." };
  }
  const files = formData.getAll("fotos").filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length > 6) return { ok: false, message: "Envie no máximo 6 fotografias." };
  let images: string[] = [];
  try {
    images = [];
    for (const file of files) images.push(await storeImage(file, "anuncios"));
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Não foi possível receber as fotos." };
  }
  const purpose = String(formData.get("purpose") ?? "") as Purpose;
  const parsed = requestSchema.safeParse({
    name: cleanText(String(formData.get("name") ?? "")),
    phone: cleanText(String(formData.get("phone") ?? "")),
    email: cleanText(String(formData.get("email") ?? "")).toLowerCase(),
    propertyType: cleanText(String(formData.get("propertyType") ?? "")),
    city: cleanText(String(formData.get("city") ?? "")),
    neighborhood: cleanText(String(formData.get("neighborhood") ?? "")),
    purpose,
    expectedPrice: parseMoney(String(formData.get("expectedPrice") ?? "")),
    description: cleanText(String(formData.get("description") ?? "")),
    images,
    consent: formData.get("consent") === "sim",
  });
  if (!parsed.success) return { ok: false, message: issueMessage(parsed.error) };
  try {
    await repository().createRequest(parsed.data);
  } catch {
    return { ok: false, message: "Não foi possível registrar o anúncio agora." };
  }
  return { ok: true, message: "Solicitação recebida. A MIRE vai analisar o imóvel antes de qualquer publicação." };
}
