import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionCookie, verifySession } from "@/lib/session";

export function isSupabaseAuthConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function createSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          /* Em Server Components o cookie pode ser somente leitura. */
        }
      },
    },
  });
}

export async function getSessionEmail() {
  const jar = await cookies();
  const token = jar.get(sessionCookie.name)?.value;
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (token && secret) {
    const email = await verifySession(token, secret);
    if (email) return email;
  }
  if (!isSupabaseAuthConfigured()) return null;
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user?.email) return null;
  const role = typeof user.app_metadata?.role === "string" ? user.app_metadata.role : "";
  const adminEmail = (process.env.ADMIN_EMAIL ?? "").toLowerCase();
  if (role === "admin" || user.email.toLowerCase() === adminEmail) return user.email;
  return null;
}

export async function requireAdmin() {
  const email = await getSessionEmail();
  if (!email) redirect("/admin/login");
  return email;
}
