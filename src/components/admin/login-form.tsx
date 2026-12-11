"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { fieldClass, labelClass, primaryButton } from "@/lib/ui";

export function LoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="grid w-full max-w-md gap-4 border border-line bg-white p-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setMessage("");
        const data = new FormData(event.currentTarget);
        const next = new URLSearchParams(window.location.search).get("next");
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: data.get("email"), password: data.get("password"), next }),
        });
        const body = (await response.json()) as { message?: string; next?: string };
        if (!response.ok) {
          setMessage(body.message || "Não foi possível entrar.");
          setPending(false);
          return;
        }
        router.push(body.next || "/admin");
        router.refresh();
      }}
    >
      <label>
        <span className={labelClass}>E-mail</span>
        <input name="email" type="email" autoComplete="username" required className={fieldClass} />
      </label>
      <label>
        <span className={labelClass}>Senha</span>
        <input name="password" type="password" autoComplete="current-password" required className={fieldClass} />
      </label>
      {message ? <p className="text-sm text-danger">{message}</p> : null}
      <button className={primaryButton} disabled={pending} type="submit">{pending ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
