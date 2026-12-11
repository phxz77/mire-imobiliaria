import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { siteUrl } from "@/lib/format";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "MIRE Imobiliária | Engenheiro Coelho – SP",
    template: "%s | MIRE Imobiliária",
  },
  description:
    "Compra, venda e aluguel de imóveis com a MIRE Imobiliária, em Engenheiro Coelho – SP. Avaliação, administração e divulgação de oportunidades.",
  applicationName: "MIRE Imobiliária",
  authors: [{ name: "MIRE Imobiliária" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "MIRE Imobiliária",
    title: "MIRE Imobiliária | Engenheiro Coelho – SP",
    description:
      "Encontre oportunidades para comprar ou alugar com a confiança e o atendimento da MIRE Imobiliária.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fraunces.variable} ${outfit.variable} h-full antialiased`}>
      <body className="min-h-full bg-paper text-ink">{children}</body>
    </html>
  );
}
