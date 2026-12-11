"use client";

import { useState } from "react";
import { RENT_BANDS, SALE_BANDS } from "@/lib/constants";
import { sameText } from "@/lib/format";
import { primaryButton, labelClass } from "@/lib/ui";
import type { FilterOptions, Purpose } from "@/lib/types";

const selectClass = "h-12 w-full border border-line bg-white px-3 text-sm text-ink";

export function HeroSearch({ options }: { options: FilterOptions }) {
  const [purpose, setPurpose] = useState<Purpose>("sale");
  const [city, setCity] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [band, setBand] = useState(0);
  const [rooms, setRooms] = useState("");
  const bands = purpose === "rent" ? RENT_BANDS : SALE_BANDS;
  const selectedBand = bands[band] ?? bands[0];
  const neighborhoods = options.neighborhoods.filter((item) => !city || sameText(item.city, city));

  return (
    <form action={purpose === "rent" ? "/alugar" : "/comprar"} className="grid gap-3 bg-paper/95 p-4 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.85)] backdrop-blur md:grid-cols-2 md:p-5 xl:grid-cols-6">
      <fieldset className="md:col-span-2 xl:col-span-6">
        <legend className="sr-only">Finalidade</legend>
        <div className="flex gap-2">
          {(["sale", "rent"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={purpose === item}
              onClick={() => {
                setPurpose(item);
                setBand(0);
              }}
              className={`h-10 px-4 text-[12px] uppercase tracking-[0.16em] ${purpose === item ? "bg-ink text-paper" : "border border-line text-ink"}`}
            >
              {item === "sale" ? "Comprar" : "Alugar"}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        <span className={labelClass}>Tipo de imóvel</span>
        <select name="tipo" className={selectClass} defaultValue="">
          <option value="">Todos</option>
          {options.types.map((type) => (
            <option key={type.id} value={type.slug}>{type.name}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={labelClass}>Cidade</span>
        <select
          name="cidade"
          className={selectClass}
          value={city}
          onChange={(event) => {
            setCity(event.target.value);
            setNeighborhood("");
          }}
        >
          <option value="">Todas</option>
          {options.cities.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={labelClass}>Bairro</span>
        <select name="bairro" className={selectClass} value={neighborhood} onChange={(event) => setNeighborhood(event.target.value)}>
          <option value="">Todos</option>
          {neighborhoods.map((item) => (
            <option key={`${item.city}-${item.name}`} value={item.name}>{item.name}</option>
          ))}
        </select>
      </label>
      <label>
        <span className={labelClass}>Faixa de preço</span>
        <select className={selectClass} value={band} aria-label="Faixa de preço" onChange={(event) => setBand(Number(event.target.value))}>
          {bands.map((item, index) => (
            <option key={item.label} value={index}>{item.label}</option>
          ))}
        </select>
        {selectedBand?.min ? <input type="hidden" name="precoMin" value={selectedBand.min} /> : null}
        {selectedBand?.max ? <input type="hidden" name="precoMax" value={selectedBand.max} /> : null}
      </label>
      <label>
        <span className={labelClass}>Quartos</span>
        <select className={selectClass} value={rooms} aria-label="Quantidade de quartos" onChange={(event) => setRooms(event.target.value)}>
          <option value="">Qualquer</option>
          <option value="1">1+</option>
          <option value="2">2+</option>
          <option value="3">3+</option>
          <option value="4">4+</option>
        </select>
        {rooms ? <input type="hidden" name="quartos" value={rooms} /> : null}
      </label>
      <div className="flex items-end md:col-span-2 xl:col-span-1">
        <button className={`${primaryButton} w-full`} type="submit">Encontrar meu imóvel</button>
      </div>
    </form>
  );
}
