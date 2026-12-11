"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { savePropertyAction } from "@/lib/actions/admin";
import { fieldClass, labelClass, primaryButton, secondaryButton } from "@/lib/ui";
import type { Property, PropertyInput, PropertyStatus, PropertyType, Purpose } from "@/lib/types";

function fromProperty(property: Property): PropertyInput {
  return {
    id: property.id,
    code: property.code,
    title: property.title,
    description: property.description,
    purpose: property.purpose,
    status: property.status,
    typeSlug: property.typeSlug,
    price: property.price,
    condoFee: property.condoFee,
    iptu: property.iptu,
    city: property.city,
    neighborhood: property.neighborhood,
    state: property.state,
    address: property.address ?? "",
    showAddress: property.showAddress,
    lat: property.lat,
    lng: property.lng,
    area: property.area,
    bedrooms: property.bedrooms,
    suites: property.suites,
    bathrooms: property.bathrooms,
    parking: property.parking,
    featured: property.featured,
    special: property.special,
    published: property.published,
    demo: property.demo,
    features: property.features,
    images: [...property.images].sort((a, b) => a.sortOrder - b.sortOrder).map((image) => ({
      url: image.url,
      alt: image.alt,
      isCover: image.isCover,
    })),
  };
}

export function PropertyForm({
  types,
  property,
  suggestedCode,
}: {
  types: PropertyType[];
  property?: Property;
  suggestedCode: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<PropertyInput>(
    property
      ? fromProperty(property)
      : {
          code: suggestedCode,
          title: "",
          description: "",
          purpose: "sale",
          status: "available",
          typeSlug: types[0]?.slug ?? "casa",
          price: 0,
          condoFee: null,
          iptu: null,
          city: "Engenheiro Coelho",
          neighborhood: "",
          state: "SP",
          address: "",
          showAddress: false,
          lat: null,
          lng: null,
          area: 0,
          bedrooms: 0,
          suites: 0,
          bathrooms: 0,
          parking: 0,
          featured: false,
          special: false,
          published: false,
          demo: false,
          features: [],
          images: [],
        },
  );
  const [feature, setFeature] = useState("");
  const [lat, setLat] = useState(property?.lat?.toString() ?? "");
  const [lng, setLng] = useState(property?.lng?.toString() ?? "");
  const [condo, setCondo] = useState(property?.condoFee?.toString() ?? "");
  const [iptu, setIptu] = useState(property?.iptu?.toString() ?? "");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function set<K extends keyof PropertyInput>(key: K, value: PropertyInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setMessage("");
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; message?: string };
      if (!response.ok || !data.url) {
        setMessage(data.message || "Não foi possível enviar a imagem.");
        return;
      }
      setForm((current) => ({
        ...current,
        images: [...current.images, { url: data.url!, alt: current.title || "Foto do imóvel", isCover: current.images.length === 0 }],
      }));
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const latNumber = lat.trim() ? Number(lat) : null;
    const lngNumber = lng.trim() ? Number(lng) : null;
    if ((lat.trim() && Number.isNaN(latNumber)) || (lng.trim() && Number.isNaN(lngNumber))) {
      setMessage("Latitude e longitude precisam ser números.");
      setPending(false);
      return;
    }
    const result = await savePropertyAction({
      ...form,
      lat: latNumber,
      lng: lngNumber,
      condoFee: condo.trim() ? Number(condo) : null,
      iptu: iptu.trim() ? Number(iptu) : null,
    });
    setPending(false);
    setMessage(result.message);
    if (result.ok && result.id) {
      router.push(`/admin/imoveis/${result.id}`);
      router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8">
      <section className="grid gap-4 border border-line bg-white p-5 md:grid-cols-3">
        <label>
          <span className={labelClass}>Código</span>
          <input className={fieldClass} value={form.code} onChange={(event) => set("code", event.target.value)} />
        </label>
        <label>
          <span className={labelClass}>Finalidade</span>
          <select className={fieldClass} value={form.purpose} onChange={(event) => set("purpose", event.target.value as Purpose)}>
            <option value="sale">Venda</option>
            <option value="rent">Aluguel</option>
          </select>
        </label>
        <label>
          <span className={labelClass}>Status</span>
          <select className={fieldClass} value={form.status} onChange={(event) => set("status", event.target.value as PropertyStatus)}>
            <option value="available">Disponível</option>
            <option value="reserved">Reservado</option>
            <option value="sold">Vendido</option>
            <option value="rented">Alugado</option>
          </select>
        </label>
        <label>
          <span className={labelClass}>Tipo</span>
          <select className={fieldClass} value={form.typeSlug} onChange={(event) => set("typeSlug", event.target.value)}>
            {types.map((type) => <option key={type.id} value={type.slug}>{type.name}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.published} onChange={(event) => set("published", event.target.checked)} /> Publicado</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(event) => set("featured", event.target.checked)} /> Destaque</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.special} onChange={(event) => set("special", event.target.checked)} /> Oportunidade especial</label>
        {form.demo ? (
          <label className="text-sm md:col-span-2">
            <span className="flex items-center gap-2"><input type="checkbox" checked={form.demo} onChange={(event) => set("demo", event.target.checked)} /> Registro de demonstração</span>
            <span className="mt-1 block text-xs text-muted">Desmarque somente se substituir este exemplo por um imóvel real, com dados verdadeiros.</span>
          </label>
        ) : null}
      </section>

      <section className="grid gap-4 border border-line bg-white p-5">
        <label>
          <span className={labelClass}>Título</span>
          <input className={fieldClass} required value={form.title} onChange={(event) => set("title", event.target.value)} />
        </label>
        <label>
          <span className={labelClass}>Descrição</span>
          <textarea className="min-h-40 w-full border border-line p-3 text-sm" value={form.description} onChange={(event) => set("description", event.target.value)} />
        </label>
      </section>

      <section className="grid gap-4 border border-line bg-white p-5 md:grid-cols-3">
        <label>
          <span className={labelClass}>Valor</span>
          <input className={fieldClass} inputMode="decimal" value={form.price} onChange={(event) => set("price", Number(event.target.value))} />
        </label>
        <label>
          <span className={labelClass}>Condomínio</span>
          <input className={fieldClass} inputMode="decimal" value={condo} onChange={(event) => setCondo(event.target.value)} />
        </label>
        <label>
          <span className={labelClass}>IPTU</span>
          <input className={fieldClass} inputMode="decimal" value={iptu} onChange={(event) => setIptu(event.target.value)} />
        </label>
        <label>
          <span className={labelClass}>Cidade</span>
          <input className={fieldClass} required value={form.city} onChange={(event) => set("city", event.target.value)} />
        </label>
        <label>
          <span className={labelClass}>Bairro</span>
          <input className={fieldClass} required value={form.neighborhood} onChange={(event) => set("neighborhood", event.target.value)} />
        </label>
        <label>
          <span className={labelClass}>UF</span>
          <input className={fieldClass} maxLength={2} value={form.state} onChange={(event) => set("state", event.target.value)} />
        </label>
        <label className="md:col-span-2">
          <span className={labelClass}>Endereço</span>
          <input className={fieldClass} value={form.address} onChange={(event) => set("address", event.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.showAddress} onChange={(event) => set("showAddress", event.target.checked)} /> Autorizar divulgação do endereço</label>
        <label>
          <span className={labelClass}>Latitude conferida</span>
          <input className={fieldClass} value={lat} onChange={(event) => setLat(event.target.value)} placeholder="Opcional" />
        </label>
        <label>
          <span className={labelClass}>Longitude conferida</span>
          <input className={fieldClass} value={lng} onChange={(event) => setLng(event.target.value)} placeholder="Opcional" />
        </label>
      </section>

      <section className="grid gap-4 border border-line bg-white p-5 md:grid-cols-5">
        {([
          ["area", "Metragem"],
          ["bedrooms", "Quartos"],
          ["suites", "Suítes"],
          ["bathrooms", "Banheiros"],
          ["parking", "Vagas"],
        ] as const).map(([key, label]) => (
          <label key={key}>
            <span className={labelClass}>{label}</span>
            <input className={fieldClass} inputMode="numeric" value={form[key]} onChange={(event) => set(key, Number(event.target.value))} />
          </label>
        ))}
      </section>

      <section className="border border-line bg-white p-5">
        <span className={labelClass}>Diferenciais</span>
        <div className="flex gap-2">
          <input className={fieldClass} value={feature} onChange={(event) => setFeature(event.target.value)} placeholder="Ex.: quintal" />
          <button
            type="button"
            className={secondaryButton}
            onClick={() => {
              if (!feature.trim()) return;
              set("features", [...form.features, feature.trim()]);
              setFeature("");
            }}
          >
            Adicionar
          </button>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {form.features.map((item) => (
            <li key={item}>
              <button type="button" className="border border-line px-3 py-2 text-sm" onClick={() => set("features", form.features.filter((featureItem) => featureItem !== item))}>
                {item} ×
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="border border-line bg-white p-5">
        <span className={labelClass}>Imagens</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => upload(event.target.files)} />
        <ul className="mt-4 grid gap-3">
          {form.images.map((image, index) => (
            <li key={`${image.url}-${index}`} className="flex flex-col gap-3 border border-line p-3 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="h-20 w-28 object-cover" />
              <input className={fieldClass} value={image.alt} onChange={(event) => {
                const images = [...form.images];
                images[index] = { ...image, alt: event.target.value };
                set("images", images);
              }} />
              <div className="flex gap-2">
                <button type="button" className={secondaryButton} onClick={() => set("images", form.images.map((item, itemIndex) => ({ ...item, isCover: itemIndex === index })))}>Capa</button>
                <button type="button" className={secondaryButton} onClick={() => set("images", form.images.filter((_, itemIndex) => itemIndex !== index))}>Excluir</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {message ? <p className="text-sm">{message}</p> : null}
      <button className={primaryButton} disabled={pending} type="submit">{pending ? "Salvando…" : "Salvar imóvel"}</button>
    </form>
  );
}
