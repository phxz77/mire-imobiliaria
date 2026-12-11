import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isSupabaseAuthConfigured } from "@/lib/auth";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { createSessionToken, equalSecret, safeAdminPath, sessionCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  if (!rateLimit(`login:${clientKey(request.headers.get("x-forwarded-for"))}`, 8, 15 * 60 * 1000)) {
    return NextResponse.json({ message: "Muitas tentativas. Aguarde alguns minutos." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { email?: string; password?: string; next?: string } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const nextPath = safeAdminPath(body?.next ?? null);
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";

  if (secret.length < 32) {
    return NextResponse.json({ message: "Defina ADMIN_SESSION_SECRET com pelo menos 32 caracteres." }, { status: 500 });
  }

  if (adminEmail && adminPassword && equalSecret(email, adminEmail) && equalSecret(password, adminPassword)) {
    const response = NextResponse.json({ ok: true, next: nextPath });
    response.cookies.set(sessionCookie.name, await createSessionToken(email, secret), sessionCookie.options);
    return response;
  }

  if (isSupabaseAuthConfigured()) {
    let response = NextResponse.json({ ok: true, next: nextPath });
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const cookie of cookiesToSet) request.cookies.set(cookie.name, cookie.value);
          response = NextResponse.json({ ok: true, next: nextPath });
          for (const cookie of cookiesToSet) response.cookies.set(cookie.name, cookie.value, cookie.options);
        },
      },
    });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (!error && data.user?.email) {
      const role = typeof data.user.app_metadata?.role === "string" ? data.user.app_metadata.role : "";
      if (role === "admin" || data.user.email.toLowerCase() === adminEmail) return response;
      await supabase.auth.signOut();
      return NextResponse.json({ message: "Este usuário não administra a plataforma." }, { status: 403 });
    }
  }

  return NextResponse.json({ message: "E-mail ou senha incorretos." }, { status: 401 });
}
