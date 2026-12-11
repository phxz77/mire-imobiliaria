import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-5 py-16">
      <Logo />
      <h1 className="mt-8 font-serif text-4xl font-light">Painel da MIRE</h1>
      <p className="mb-8 mt-3 max-w-sm text-center text-sm text-muted">Acesso restrito à equipe. Os imóveis e contatos são administrados aqui.</p>
      <LoginForm />
    </div>
  );
}
