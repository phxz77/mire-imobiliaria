import { NextResponse } from "next/server";
import { createSupabaseServer, isSupabaseAuthConfigured } from "@/lib/auth";
import { sessionCookie } from "@/lib/session";
import { siteUrl } from "@/lib/format";

export async function POST() {
  if (isSupabaseAuthConfigured()) {
    const supabase = await createSupabaseServer();
    await supabase.auth.signOut();
  }
  const response = NextResponse.redirect(new URL("/admin/login", siteUrl()));
  response.cookies.set(sessionCookie.name, "", { ...sessionCookie.options, maxAge: 0 });
  return response;
}
