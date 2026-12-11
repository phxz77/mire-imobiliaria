import type { SiteSettings } from "@/lib/types";

export const PHOTO = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1800&q=80`;

export const DEFAULT_SETTINGS: SiteSettings = {
  companyName: "MIRE Imobiliária",
  legalName: "MIRE Construtora Administradora e Consultoria de Imóveis Ltda.",
  cnpj: "23.443.206/0001-91",
  founded: "2015",
  address: "Rua Francisco Regiani, 837",
  district: "Residencial Jacarandá",
  city: "Engenheiro Coelho",
  state: "SP",
  cep: "13448-459",
  email: "mireconstrutoraadministradoraeconsultoriadeimoveis@gmail.com",
  phone: "1148556463",
  whatsapp: "5519999731668",
  heroTitle: "Seu próximo imóvel começa aqui.",
  heroSubtitle:
    "Encontre oportunidades para comprar ou alugar com a confiança e o atendimento da MIRE.",
  heroImage: PHOTO("photo-1600585154340-be6161a56a0c"),
  aboutTitle: "Mais do que encontrar imóveis, conectamos você a novas possibilidades.",
  aboutText:
    "A MIRE Imobiliária é o nome fantasia da MIRE Construtora Administradora e Consultoria de Imóveis Ltda., com sede em Engenheiro Coelho – SP desde 2015.\n\nO trabalho reúne construção, compra e venda, locação, avaliação imobiliária, administração de propriedades e divulgação de oportunidades. Cada imóvel entra no catálogo depois de cadastro da equipe, com as informações que o proprietário autoriza mostrar.\n\nA atuação começa em Engenheiro Coelho e acompanha outros municípios quando há um imóvel real para apresentar. A vitrine cresce pelo painel, sem página genérica para cidade em que a MIRE não tenha presença.",
  aboutImage: PHOTO("photo-1600607687939-ce8a6c25118c"),
  ctaTitle: "Está procurando um imóvel ou deseja anunciar o seu?",
  ctaText:
    "Conte o que você procura ou envie os dados do seu imóvel. A equipe analisa o contato e retorna pelo WhatsApp, telefone ou e-mail.",
  services: [
    {
      title: "Compra e venda",
      text: "Intermediação na compra e venda de imóveis, do primeiro contato até a condução da negociação.",
    },
    {
      title: "Locação",
      text: "Apoio a proprietários e interessados na locação de imóveis residenciais e comerciais.",
    },
    {
      title: "Avaliação",
      text: "Avaliação imobiliária para orientar preço, decisão e conversa com mais clareza.",
    },
    {
      title: "Administração",
      text: "Gestão e administração de propriedades para quem precisa de rotina e acompanhamento.",
    },
    {
      title: "Divulgação",
      text: "Apresentação das oportunidades no catálogo da MIRE e nos canais diretos de atendimento.",
    },
  ],
  banners: [
    {
      id: "banner-principal",
      image: PHOTO("photo-1600585154340-be6161a56a0c"),
      title: "",
      subtitle: "",
      href: "/comprar",
      active: true,
    },
  ],
};

export const SALE_BANDS = [
  { label: "Qualquer valor", min: "", max: "" },
  { label: "Até R$ 300 mil", min: "", max: "300000" },
  { label: "R$ 300 a 600 mil", min: "300000", max: "600000" },
  { label: "R$ 600 mil a 1 milhão", min: "600000", max: "1000000" },
  { label: "R$ 1 a 2 milhões", min: "1000000", max: "2000000" },
  { label: "Acima de R$ 2 milhões", min: "2000000", max: "" },
];

export const RENT_BANDS = [
  { label: "Qualquer valor", min: "", max: "" },
  { label: "Até R$ 1.500", min: "", max: "1500" },
  { label: "R$ 1.500 a 3.000", min: "1500", max: "3000" },
  { label: "R$ 3.000 a 6.000", min: "3000", max: "6000" },
  { label: "Acima de R$ 6.000", min: "6000", max: "" },
];

export const PUBLIC_TAG = "mire-public";
