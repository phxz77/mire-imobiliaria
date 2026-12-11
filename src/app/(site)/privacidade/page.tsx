import type { Metadata } from "next";
import { getPublicShell } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como a MIRE Imobiliária trata os dados enviados pelos formulários do site.",
  alternates: { canonical: "/privacidade" },
  robots: { index: true, follow: true },
};

export default async function Page() {
  const { settings } = await getPublicShell();
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 text-base leading-8 sm:px-8 lg:py-16">
      <p className="text-[11px] uppercase tracking-[0.28em] text-brass">LGPD</p>
      <h1 className="mt-3 font-serif text-5xl font-light">Política de privacidade</h1>
      <p className="mt-6">
        Esta política descreve o tratamento de dados pessoais no site da {settings.legalName}, CNPJ {settings.cnpj}, com sede em {settings.address}, {settings.district}, {settings.city} – {settings.state}.
      </p>
      <h2 className="mt-8 font-serif text-3xl font-light">Dados que coletamos</h2>
      <p>
        Nos formulários de contato, interesse por imóvel e anúncio de proprietário, pedimos nome, telefone, e-mail e a mensagem ou descrição enviada. No anúncio de imóvel, fotografias são opcionais. O envio só segue com o consentimento marcado no formulário.
      </p>
      <h2 className="mt-8 font-serif text-3xl font-light">Para que usamos</h2>
      <p>
        Os dados servem para responder o contato, analisar um imóvel antes de eventual publicação e dar continuidade ao atendimento. A base é o consentimento e, quando houver negociação, a execução de procedimentos preliminares pedidos pela pessoa. Não vendemos esses dados e não usamos cookies de publicidade.
      </p>
      <h2 className="mt-8 font-serif text-3xl font-light">Favoritos e sessão</h2>
      <p>
        Um identificador aleatório, guardado em cookie, associa os imóveis favoritados àquele navegador. Ele não pede nome nem e-mail. O painel administrativo usa um cookie de sessão httpOnly, restrito à equipe.
      </p>
      <h2 className="mt-8 font-serif text-3xl font-light">Armazenamento</h2>
      <p>
        Em operação local, os registros ficam no servidor da aplicação. Em produção com Supabase, ficam no banco PostgreSQL e, quando houver imagens, no armazenamento configurado. O acesso administrativo é autenticado. Leads e solicitações de anúncio não ficam públicos.
      </p>
      <h2 className="mt-8 font-serif text-3xl font-light">Por quanto tempo</h2>
      <p>
        Mantemos os contatos pelo tempo necessário para o atendimento e obrigações relacionadas. A pessoa pode pedir exclusão quando não houver dever legal de guarda.
      </p>
      <h2 className="mt-8 font-serif text-3xl font-light">Direitos</h2>
      <p>
        Você pode pedir confirmação, acesso, correção, anonimização ou exclusão dos seus dados, além de revogar o consentimento. Escreva para {settings.email} ou fale pelo telefone informado no site. Também é possível procurar a Autoridade Nacional de Proteção de Dados.
      </p>
      <p className="mt-8 text-sm text-muted">
        Esta página explica a prática deste site. Ela não substitui orientação jurídica específica da empresa.
      </p>
    </div>
  );
}
