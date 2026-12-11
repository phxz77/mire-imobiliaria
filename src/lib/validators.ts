import { z } from "zod";

const imageUrl = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => value.startsWith("/uploads/") || value.startsWith("https://"), "Endereço de imagem inválido.");

export const propertySchema = z
  .object({
    id: z.string().min(1).optional(),
    code: z.string().trim().max(20),
    title: z.string().trim().min(3, "Informe um título com pelo menos 3 caracteres.").max(140),
    description: z.string().trim().max(8000),
    purpose: z.enum(["sale", "rent"], { error: "Escolha venda ou aluguel." }),
    status: z.enum(["available", "reserved", "sold", "rented"], { error: "Status inválido." }),
    typeSlug: z.string().trim().min(1, "Escolha o tipo do imóvel."),
    price: z.number().min(0, "Informe um valor válido.").max(1_000_000_000),
    condoFee: z.number().min(0).nullable(),
    iptu: z.number().min(0).nullable(),
    city: z.string().trim().min(2, "Informe a cidade.").max(80),
    neighborhood: z.string().trim().min(2, "Informe o bairro.").max(80),
    state: z.string().trim().length(2, "Use a sigla do estado."),
    address: z.string().trim().max(180),
    showAddress: z.boolean(),
    lat: z.number().min(-90).max(90).nullable(),
    lng: z.number().min(-180).max(180).nullable(),
    area: z.number().min(0).max(1_000_000),
    bedrooms: z.number().int().min(0).max(40),
    suites: z.number().int().min(0).max(40),
    bathrooms: z.number().int().min(0).max(40),
    parking: z.number().int().min(0).max(40),
    featured: z.boolean(),
    special: z.boolean(),
    published: z.boolean(),
    demo: z.boolean(),
    features: z.array(z.string().trim().min(1).max(80)).max(30),
    images: z
      .array(
        z.object({
          url: imageUrl,
          alt: z.string().trim().max(180),
          isCover: z.boolean(),
        }),
      )
      .max(12, "Use no máximo 12 imagens."),
  })
  .refine((value) => (value.lat == null) === (value.lng == null), {
    message: "Informe latitude e longitude juntas, ou deixe as duas em branco.",
  });

export const leadSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  phone: z.string().trim().refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 13;
  }, "Informe um telefone válido."),
  email: z.email("Informe um e-mail válido."),
  message: z.string().trim().max(2000),
  propertyId: z.string().nullable(),
  consent: z.literal(true, { error: "É preciso autorizar o uso dos dados para este contato." }),
});

export const requestSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  phone: z.string().trim().refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 13;
  }, "Informe um telefone válido."),
  email: z.email("Informe um e-mail válido."),
  propertyType: z.string().trim().min(2, "Informe o tipo do imóvel.").max(80),
  city: z.string().trim().min(2, "Informe a cidade.").max(80),
  neighborhood: z.string().trim().min(2, "Informe o bairro.").max(80),
  purpose: z.enum(["sale", "rent"], { error: "Escolha venda ou aluguel." }),
  expectedPrice: z.number().min(0).nullable(),
  description: z.string().trim().min(10, "Descreva o imóvel com um pouco mais de detalhe.").max(4000),
  images: z.array(imageUrl).max(6),
  consent: z.literal(true, { error: "É preciso autorizar o uso dos dados para analisar o anúncio." }),
});

export const settingsSchema = z.object({
  companyName: z.string().trim().min(2).max(80),
  legalName: z.string().trim().min(2).max(180),
  cnpj: z.string().trim().min(14).max(20),
  founded: z.string().trim().max(20),
  address: z.string().trim().min(3).max(180),
  district: z.string().trim().max(80),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().length(2),
  cep: z.string().trim().max(12),
  email: z.email(),
  phone: z.string().trim().max(20),
  whatsapp: z.string().trim().regex(/^\d{12,13}$/, "Informe o WhatsApp com DDI e DDD, somente números."),
  heroTitle: z.string().trim().min(3).max(140),
  heroSubtitle: z.string().trim().min(3).max(280),
  heroImage: imageUrl,
  aboutTitle: z.string().trim().min(3).max(180),
  aboutText: z.string().trim().min(10).max(4000),
  aboutImage: imageUrl,
  ctaTitle: z.string().trim().min(3).max(180),
  ctaText: z.string().trim().min(3).max(500),
  services: z.array(z.object({ title: z.string().trim().min(2).max(60), text: z.string().trim().min(2).max(280) })).max(8),
  banners: z
    .array(
      z.object({
        id: z.string().min(1),
        image: imageUrl,
        title: z.string().trim().max(140),
        subtitle: z.string().trim().max(280),
        href: z
          .string()
          .trim()
          .max(180)
          .refine((value) => value === "" || value.startsWith("/") || value.startsWith("https://"), "O link do banner deve começar com / ou https://."),
        active: z.boolean(),
      }),
    )
    .max(6),
});

export function issueMessage(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message || "Verifique os dados informados.";
}
