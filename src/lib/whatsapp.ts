import type { Purpose, SiteSettings } from "@/lib/types";

export function whatsAppHref(whatsapp: string, message: string) {
  const digits = whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function generalWhatsApp(settings: Pick<SiteSettings, "whatsapp">) {
  return whatsAppHref(settings.whatsapp, "Olá, MIRE. Gostaria de falar com a imobiliária.");
}

export function propertyWhatsApp(
  settings: Pick<SiteSettings, "whatsapp">,
  property: { code: string; title: string; city: string; purpose: Purpose },
) {
  const interest = property.purpose === "rent" ? "alugar" : "comprar";
  return whatsAppHref(
    settings.whatsapp,
    `Olá, MIRE. Vi o imóvel ${property.code} (${property.title}, ${property.city}) e tenho interesse em ${interest}.`,
  );
}

export function mapsSearchUrl(settings: Pick<SiteSettings, "address" | "district" | "city" | "state" | "cep">) {
  const query = `${settings.address}, ${settings.district}, ${settings.city} - ${settings.state}, ${settings.cep}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function heroContent(settings: SiteSettings) {
  const banner = settings.banners.find((item) => item.active && item.image);
  return {
    title: banner?.title || settings.heroTitle,
    subtitle: banner?.subtitle || settings.heroSubtitle,
    image: banner?.image || settings.heroImage,
    href: banner?.href || "/comprar",
  };
}
