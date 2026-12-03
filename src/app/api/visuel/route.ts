import { generateImage } from "ai";
import { createHash } from "node:crypto";
import { db, isDbConfigured, uploadPublic } from "@/lib/supabase/server";
import { buildVisualPrompt } from "@/lib/visual-prompt";
import { cleanList, clean } from "@/lib/validate";
import { newToken } from "@/lib/site";

export const maxDuration = 60;

const PER_IP = Number(process.env.VISUAL_MAX_PER_DAY ?? 5);
const GLOBAL = Number(process.env.VISUAL_GLOBAL_MAX_PER_DAY ?? 150);
const memory = new Map<string, number[]>();

function cloudflareReady() {
  return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
}

function gatewayReady() {
  return cloudflareReady() || Boolean(process.env.AI_GATEWAY_API_KEY);
}

/** Cloudflare Workers AI (FLUX.1 schnell) : gratuit dans la limite quotidienne de Cloudflare. */
async function generateWithCloudflare(prompt: string): Promise<{ bytes: Uint8Array; mediaType: string; base64: string }> {
  const model = process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell";
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${model}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, steps: 6 }),
  });
  if (!res.ok) throw new Error(`Cloudflare ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { result?: { image?: string } };
  const base64 = data.result?.image;
  if (!base64) throw new Error("Cloudflare : pas d'image dans la réponse");
  return { base64, bytes: Uint8Array.from(Buffer.from(base64, "base64")), mediaType: "image/jpeg" };
}

function ipHash(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "inconnu";
  return createHash("sha256").update(`${ip}:${process.env.VISUAL_SALT ?? "fleurs"}`).digest("hex").slice(0, 32);
}

async function allowed(hash: string): Promise<{ ok: boolean; left: number }> {
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  if (!isDbConfigured()) {
    const list = (memory.get(hash) ?? []).filter((t) => t > Date.now() - 24 * 3600 * 1000);
    memory.set(hash, list);
    return { ok: list.length < PER_IP, left: PER_IP - list.length };
  }
  const [{ count: mine }, { count: all }] = await Promise.all([
    db().from("visual_generations").select("id", { count: "exact", head: true }).eq("ip_hash", hash).gte("created_at", since),
    db().from("visual_generations").select("id", { count: "exact", head: true }).gte("created_at", since),
  ]);
  return { ok: (mine ?? 0) < PER_IP && (all ?? 0) < GLOBAL, left: PER_IP - (mine ?? 0) };
}

async function record(hash: string) {
  if (!isDbConfigured()) {
    memory.set(hash, [...(memory.get(hash) ?? []), Date.now()]);
    return;
  }
  await db().from("visual_generations").insert({ ip_hash: hash });
}

export async function POST(req: Request) {
  if (!gatewayReady()) {
    return Response.json({ error: "La génération de visuels n'est pas encore activée sur le site." }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const input = {
    typeSlug: clean(body.typeSlug, 60),
    sizeLabel: clean(body.sizeLabel, 40),
    nature: clean(body.nature, 20),
    colors: cleanList(body.colors, 4, 30),
    flowers: cleanList(body.flowers, 8, 60),
    foliage: cleanList(body.foliage, 4, 60),
    objects: cleanList(body.objects, 4, 60),
  };
  if (!input.typeSlug) return Response.json({ error: "Choisissez d'abord un type de composition." }, { status: 400 });

  const hash = ipHash(req);
  const quota = await allowed(hash);
  if (!quota.ok) {
    return Response.json({ error: "Vous avez atteint le nombre de visuels pour aujourd'hui. Vous pouvez quand même envoyer votre demande !" }, { status: 429 });
  }

  try {
    const prompt = buildVisualPrompt(input);
    let image: { uint8Array: Uint8Array; mediaType: string; base64: string };
    if (cloudflareReady()) {
      const cf = await generateWithCloudflare(prompt);
      image = { uint8Array: cf.bytes, mediaType: cf.mediaType, base64: cf.base64 };
    } else {
      const out = await generateImage({ model: process.env.IMAGE_MODEL || "google/imagen-4.0-generate-001", prompt, aspectRatio: "3:4" });
      image = { uint8Array: out.image.uint8Array, mediaType: out.image.mediaType, base64: out.image.base64 };
    }
    await record(hash);

    let url: string;
    if (isDbConfigured()) {
      const ext = image.mediaType.includes("jpeg") ? "jpg" : image.mediaType.includes("webp") ? "webp" : "png";
      url = await uploadPublic(`visuels/${newToken()}.${ext}`, image.uint8Array, image.mediaType);
    } else {
      url = `data:${image.mediaType};base64,${image.base64}`;
    }
    return Response.json({ url, left: Math.max(0, quota.left - 1) });
  } catch (e) {
    console.error("Génération du visuel", e);
    return Response.json({ error: "Le visuel n'a pas pu être généré. Réessayez dans un instant." }, { status: 502 });
  }
}
