"use client";

import { useActionState } from "react";
import { createLeadAction, createListingAction } from "@/lib/actions/public";
import { areaClass, fieldClass, labelClass, primaryButton } from "@/lib/ui";
import type { PropertyType } from "@/lib/types";

function Notice({ message, ok }: { message: string; ok: boolean }) {
  return (
    <p role="status" className={`text-sm ${ok ? "text-forest" : "text-danger"}`}>
      {message}
    </p>
  );
}

function Honeypot() {
  return (
    <div className="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
      <label>
        Site
        <input name="company_site" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function Consent() {
  return (
    <label className="flex items-start gap-3 text-sm leading-6 text-muted">
      <input name="consent" value="sim" type="checkbox" required className="mt-1" />
      <span>
        Autorizo a MIRE a usar estes dados para responder este contato, conforme a{" "}
        <a className="underline" href="/privacidade">política de privacidade</a>.
      </span>
    </label>
  );
}

export function LeadForm({ propertyId, propertyLabel }: { propertyId?: string; propertyLabel?: string }) {
  const [state, action, pending] = useActionState(createLeadAction, null);
  if (state?.ok) return <p role="status" className="border border-line bg-white p-6 text-sm leading-6">{state.message}</p>;

  return (
    <form action={action} className="relative grid gap-4">
      <Honeypot />
      {propertyId ? <input type="hidden" name="propertyId" value={propertyId} /> : null}
      {propertyLabel ? <p className="text-sm text-muted">Interesse: {propertyLabel}</p> : null}
      <label>
        <span className={labelClass}>Nome</span>
        <input name="name" required autoComplete="name" className={fieldClass} />
      </label>
      <label>
        <span className={labelClass}>Telefone</span>
        <input name="phone" required autoComplete="tel" inputMode="tel" className={fieldClass} />
      </label>
      <label>
        <span className={labelClass}>E-mail</span>
        <input name="email" type="email" required autoComplete="email" className={fieldClass} />
      </label>
      <label>
        <span className={labelClass}>Mensagem</span>
        <textarea name="message" className={areaClass} placeholder="Conte o que você procura ou prefere combinar." />
      </label>
      <Consent />
      {state && !state.ok ? <Notice message={state.message} ok={false} /> : null}
      <button className={primaryButton} disabled={pending} type="submit">{pending ? "Enviando…" : "Enviar mensagem"}</button>
    </form>
  );
}

export function ListingForm({ types }: { types: PropertyType[] }) {
  const [state, action, pending] = useActionState(createListingAction, null);
  if (state?.ok) return <p role="status" className="border border-line bg-white p-6 text-sm leading-6">{state.message}</p>;

  return (
    <form action={action} className="relative grid gap-4">
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className={labelClass}>Nome</span>
          <input name="name" required autoComplete="name" className={fieldClass} />
        </label>
        <label>
          <span className={labelClass}>Telefone</span>
          <input name="phone" required autoComplete="tel" inputMode="tel" className={fieldClass} />
        </label>
        <label className="sm:col-span-2">
          <span className={labelClass}>E-mail</span>
          <input name="email" type="email" required autoComplete="email" className={fieldClass} />
        </label>
        <label>
          <span className={labelClass}>Tipo de imóvel</span>
          <input name="propertyType" required list="tipos-imovel" className={fieldClass} />
          <datalist id="tipos-imovel">
            {types.map((type) => <option key={type.id} value={type.name} />)}
          </datalist>
        </label>
        <label>
          <span className={labelClass}>Finalidade</span>
          <select name="purpose" className={fieldClass} defaultValue="sale">
            <option value="sale">Venda</option>
            <option value="rent">Aluguel</option>
          </select>
        </label>
        <label>
          <span className={labelClass}>Cidade</span>
          <input name="city" required className={fieldClass} defaultValue="Engenheiro Coelho" />
        </label>
        <label>
          <span className={labelClass}>Bairro</span>
          <input name="neighborhood" required className={fieldClass} />
        </label>
        <label className="sm:col-span-2">
          <span className={labelClass}>Valor pretendido</span>
          <input name="expectedPrice" inputMode="decimal" className={fieldClass} placeholder="Opcional" />
        </label>
      </div>
      <label>
        <span className={labelClass}>Descrição</span>
        <textarea name="description" required className={areaClass} placeholder="Medidas, quartos, diferenciais e o que for importante contar." />
      </label>
      <label>
        <span className={labelClass}>Fotografias opcionais</span>
        <input name="fotos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="block w-full text-sm" />
        <span className="mt-2 block text-xs text-muted">Até 6 imagens, JPG, PNG ou WebP, com no máximo 5 MB cada.</span>
      </label>
      <Consent />
      <p className="text-sm leading-6 text-muted">O imóvel não entra no ar automaticamente. A equipe analisa a solicitação antes de publicar.</p>
      {state && !state.ok ? <Notice message={state.message} ok={false} /> : null}
      <button className={primaryButton} disabled={pending} type="submit">{pending ? "Enviando…" : "Enviar para análise"}</button>
    </form>
  );
}
