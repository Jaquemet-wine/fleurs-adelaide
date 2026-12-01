export const SITE = {
  name: "Fleurs d'Adélaïde",
  owner: "Elisabeth Ramé",
  tagline: "Fleuriste événementiel en Bretagne",
  instagram: "https://www.instagram.com/fleursdadelaide/",
  instagramHandle: "@fleursdadelaide",
};

export function baseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function newToken(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("base64url");
}
