import "server-only";
import { localRepository, type Repository } from "@/lib/db/local";
import { supabaseRepository } from "@/lib/db/supabase";

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function repository(): Repository {
  return isSupabaseConfigured() ? supabaseRepository() : localRepository();
}
