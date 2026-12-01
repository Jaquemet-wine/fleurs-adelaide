import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function isDbConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

let cached: SupabaseClient | null = null;

/** Client serveur avec la clé service_role. Ne jamais importer côté client. */
export function db(): SupabaseClient {
  if (!isDbConfigured()) {
    throw new Error(
      "La base de données n'est pas configurée (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).",
    );
  }
  if (!cached) {
    cached = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cached;
}

export const BUCKET = "images";

/** Envoie un fichier dans le bucket public et renvoie son URL publique. */
export async function uploadPublic(path: string, body: ArrayBuffer | Uint8Array | Blob, contentType: string) {
  const { error } = await db().storage.from(BUCKET).upload(path, body, { contentType, upsert: true });
  if (error) throw error;
  return db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
