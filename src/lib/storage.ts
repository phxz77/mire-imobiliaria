import "server-only";
import fs from "fs/promises";
import path from "path";
import { createClient } from "@supabase/supabase-js";

function sniff(bytes: Buffer) {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes.toString("ascii", 1, 4) === "PNG") return "image/png";
  if (bytes.length > 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function storeImage(file: File, folder: string) {
  if (!file || file.size <= 0) throw new Error("Arquivo vazio.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Cada imagem pode ter no máximo 5 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) throw new Error("Envie apenas imagens JPG, PNG ou WebP.");
  const extension = kind === "image/png" ? "png" : kind === "image/webp" ? "webp" : "jpg";
  const name = `${folder}-${crypto.randomUUID()}.${extension}`;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && serviceKey) {
    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const objectPath = `${folder}/${name}`;
    const { error } = await supabase.storage.from("properties").upload(objectPath, bytes, { contentType: kind, upsert: false });
    if (error) throw new Error("Não foi possível guardar a imagem. Confira o bucket properties no Supabase.");
    return supabase.storage.from("properties").getPublicUrl(objectPath).data.publicUrl;
  }

  const directory = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, name), bytes);
  return `/uploads/${name}`;
}
