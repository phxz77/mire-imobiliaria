"use client";

import { useState } from "react";
import { saveSettingsAction } from "@/lib/actions/admin";
import { fieldClass, labelClass, primaryButton, secondaryButton } from "@/lib/ui";
import type { SiteSettings } from "@/lib/types";

export function ContentForm({ settings }: { settings: SiteSettings }) {
  const [form, setForm] = useState(settings);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function upload(file: File | undefined, key: "heroImage" | "aboutImage") {
    if (!file) return;
    const body = new FormData();
    body.set("file", file);
    const response = await fetch("/api/upload", { method: "POST", body });
    const data = (await response.json()) as { url?: string; message?: string };
    if (!response.ok || !data.url) {
      setMessage(data.message || "Não foi possível enviar a imagem.");
      return;
    }
    set(key, data.url);
  }

  return (
    <form
      className="grid gap-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        const result = await saveSettingsAction(form);
        setMessage(result.message);
        setPending(false);
      }}
    >
      <section className="grid gap-4 border border-line bg-white p-5 md:grid-cols-2">
        <label className="md:col-span-2"><span className={labelClass}>Título do banner</span><input className={fieldClass} value={form.heroTitle} onChange={(event) => set("heroTitle", event.target.value)} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Subtítulo</span><textarea className="min-h-24 w-full border border-line p-3 text-sm" value={form.heroSubtitle} onChange={(event) => set("heroSubtitle", event.target.value)} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Imagem principal</span><input className={fieldClass} value={form.heroImage} onChange={(event) => set("heroImage", event.target.value)} /></label>
        <label><span className={labelClass}>Trocar imagem principal</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => upload(event.target.files?.[0], "heroImage")} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Título institucional</span><input className={fieldClass} value={form.aboutTitle} onChange={(event) => set("aboutTitle", event.target.value)} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Texto institucional</span><textarea className="min-h-48 w-full border border-line p-3 text-sm" value={form.aboutText} onChange={(event) => set("aboutText", event.target.value)} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Imagem institucional</span><input className={fieldClass} value={form.aboutImage} onChange={(event) => set("aboutImage", event.target.value)} /></label>
        <label><span className={labelClass}>Trocar imagem institucional</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => upload(event.target.files?.[0], "aboutImage")} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Título do convite</span><input className={fieldClass} value={form.ctaTitle} onChange={(event) => set("ctaTitle", event.target.value)} /></label>
        <label className="md:col-span-2"><span className={labelClass}>Texto do convite</span><textarea className="min-h-24 w-full border border-line p-3 text-sm" value={form.ctaText} onChange={(event) => set("ctaText", event.target.value)} /></label>
      </section>
      <section className="grid gap-4 border border-line bg-white p-5 md:grid-cols-2">
        <label><span className={labelClass}>Nome fantasia</span><input className={fieldClass} value={form.companyName} onChange={(event) => set("companyName", event.target.value)} /></label>
        <label><span className={labelClass}>Razão social</span><input className={fieldClass} value={form.legalName} onChange={(event) => set("legalName", event.target.value)} /></label>
        <label><span className={labelClass}>CNPJ</span><input className={fieldClass} value={form.cnpj} onChange={(event) => set("cnpj", event.target.value)} /></label>
        <label><span className={labelClass}>Desde</span><input className={fieldClass} value={form.founded} onChange={(event) => set("founded", event.target.value)} /></label>
        <label><span className={labelClass}>Endereço</span><input className={fieldClass} value={form.address} onChange={(event) => set("address", event.target.value)} /></label>
        <label><span className={labelClass}>Bairro</span><input className={fieldClass} value={form.district} onChange={(event) => set("district", event.target.value)} /></label>
        <label><span className={labelClass}>Cidade</span><input className={fieldClass} value={form.city} onChange={(event) => set("city", event.target.value)} /></label>
        <label><span className={labelClass}>UF</span><input className={fieldClass} value={form.state} onChange={(event) => set("state", event.target.value)} /></label>
        <label><span className={labelClass}>CEP</span><input className={fieldClass} value={form.cep} onChange={(event) => set("cep", event.target.value)} /></label>
        <label><span className={labelClass}>E-mail</span><input className={fieldClass} value={form.email} onChange={(event) => set("email", event.target.value)} /></label>
        <label><span className={labelClass}>Telefone</span><input className={fieldClass} value={form.phone} onChange={(event) => set("phone", event.target.value)} /></label>
        <label><span className={labelClass}>WhatsApp com DDI</span><input className={fieldClass} value={form.whatsapp} onChange={(event) => set("whatsapp", event.target.value)} /></label>
      </section>
      <section className="grid gap-4 border border-line bg-white p-5">
        <h2 className="font-serif text-2xl">Atuação</h2>
        {form.services.map((service, index) => (
          <div key={`${service.title}-${index}`} className="grid gap-3 md:grid-cols-2">
            <input className={fieldClass} value={service.title} onChange={(event) => {
              const services = [...form.services];
              services[index] = { ...service, title: event.target.value };
              set("services", services);
            }} />
            <textarea className="min-h-24 border border-line p-3 text-sm" value={service.text} onChange={(event) => {
              const services = [...form.services];
              services[index] = { ...service, text: event.target.value };
              set("services", services);
            }} />
          </div>
        ))}
      </section>
      <section className="grid gap-4 border border-line bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">Banners</h2>
          <button
            type="button"
            className={secondaryButton}
            onClick={() => set("banners", [...form.banners, { id: crypto.randomUUID(), image: form.heroImage, title: "", subtitle: "", href: "/comprar", active: false }])}
          >
            Novo banner
          </button>
        </div>
        {form.banners.map((banner, index) => (
          <div key={banner.id} className="grid gap-3 border border-line p-3">
            <input className={fieldClass} value={banner.image} onChange={(event) => {
              const banners = [...form.banners];
              banners[index] = { ...banner, image: event.target.value };
              set("banners", banners);
            }} />
            <input className={fieldClass} placeholder="Título opcional" value={banner.title} onChange={(event) => {
              const banners = [...form.banners];
              banners[index] = { ...banner, title: event.target.value };
              set("banners", banners);
            }} />
            <input className={fieldClass} placeholder="Subtítulo opcional" value={banner.subtitle} onChange={(event) => {
              const banners = [...form.banners];
              banners[index] = { ...banner, subtitle: event.target.value };
              set("banners", banners);
            }} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={banner.active} onChange={(event) => {
                const banners = [...form.banners];
                banners[index] = { ...banner, active: event.target.checked };
                set("banners", banners);
              }} />
              Ativo. O primeiro banner ativo substitui a imagem e, se tiver texto, o título da abertura.
            </label>
            <button type="button" className="text-left text-sm text-danger" onClick={() => set("banners", form.banners.filter((item) => item.id !== banner.id))}>Remover banner</button>
          </div>
        ))}
      </section>
      {message ? <p className="text-sm">{message}</p> : null}
      <button className={primaryButton} disabled={pending} type="submit">{pending ? "Salvando…" : "Salvar conteúdo"}</button>
    </form>
  );
}
