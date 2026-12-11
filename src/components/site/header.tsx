"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { generalWhatsApp } from "@/lib/whatsapp";
import type { SiteSettings } from "@/lib/types";

const links = [
  { href: "/", label: "Início" },
  { href: "/comprar", label: "Comprar" },
  { href: "/alugar", label: "Alugar" },
  { href: "/anunciar", label: "Anunciar imóvel" },
  { href: "/sobre", label: "Sobre a MIRE" },
  { href: "/contato", label: "Contato" },
];

export function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overlay = pathname === "/" && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition ${overlay ? "border-transparent bg-transparent" : "border-line bg-paper/95 backdrop-blur"}`}>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" aria-label="MIRE Imobiliária, página inicial">
          <Logo tone={overlay ? "light" : "dark"} />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[13px] tracking-wide ${overlay ? "text-paper/90 hover:text-paper" : "text-ink/80 hover:text-ink"} ${pathname === link.href ? "underline decoration-brass underline-offset-8" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={generalWhatsApp(settings)}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden h-11 items-center px-4 text-[12px] uppercase tracking-[0.16em] sm:inline-flex ${overlay ? "bg-paper text-ink" : "bg-ink text-paper"}`}
          >
            WhatsApp
          </a>
          <button
            type="button"
            className={`inline-flex h-11 w-11 items-center justify-center lg:hidden ${overlay ? "text-paper" : "text-ink"}`}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-mobile"
            aria-label="Mobile"
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            className="absolute inset-x-0 top-20 z-40 flex h-[calc(100svh-5rem)] flex-col gap-2 bg-paper px-6 py-8 lg:hidden"
          >
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="border-b border-line py-4 font-serif text-4xl">
                {link.label}
              </Link>
            ))}
            <a href={generalWhatsApp(settings)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 items-center justify-center bg-ink text-[12px] uppercase tracking-[0.16em] text-paper">
              Falar no WhatsApp
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
