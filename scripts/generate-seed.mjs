// Génère supabase/seed.sql à partir de src/data/catalogue.json
// Usage : node scripts/generate-seed.mjs
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../src/data/catalogue.json", import.meta.url), "utf8"));
const q = (s) => (s === null || s === undefined ? "null" : `'${String(s).replace(/'/g, "''")}'`);
const arr = (a) => `array[${a.map(q).join(",")}]::text[]`;
const px = (id, w) => (id ? q(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`) : "null");
const json = (o) => `${q(JSON.stringify(o))}::jsonb`;

let sql = "-- Catalogue PROVISOIRE (généré par scripts/generate-seed.mjs)\n\n";

data.products.forEach((p) => {
  sql += `insert into products (slug,name,category,description,sizes,palette,image_url,is_featured,sort) values (${q(p.slug)},${q(p.name)},${q(p.category)},${q(p.description)},${json(p.sizes)},${arr(p.palette)},${p.image ? q(p.image) : px(p.photo, 900)},${p.featured},${p.sort}) on conflict (slug) do nothing;\n`;
});
sql += "\n";
data.catalog_items.forEach((c, i) => {
  sql += `insert into catalog_items (kind,name,nature,colors,is_premium,extra_cents,is_available,image_url,sort) values (${q(c.kind)},${q(c.name)},${q(c.nature)},${arr(c.colors)},${c.premium},${c.extra_cents},${c.available !== false},${px(c.photo, 400)},${i});\n`;
});
sql += "\n";
data.composition_types.forEach((t, i) => {
  sql += `insert into composition_types (slug,name,description,nature,sizes,sort) values (${q(t.slug)},${q(t.name)},${q(t.description)},${q(t.nature)},${json(t.sizes)},${i}) on conflict (slug) do nothing;\n`;
});
(data.gallery ?? []).forEach(([file, caption], i) => {
  sql += `insert into gallery_items (image_url,caption,sort) values (${q(`/photos/${file}.jpg`)},${q(caption)},${i});\n`;
});
const s = data.settings;
sql += `\ninsert into settings (id,pickup_address,pickup_info,phone,contact_email,opening,closures,lead_days_shop,lead_days_custom,premium_flower_cents,about_text,announcement,announcement_link) values (1,${q(s.pickup_address)},${q(s.pickup_info)},${q(s.phone)},${q(s.contact_email)},${json(s.opening)},'{}',${s.lead_days_shop},${s.lead_days_custom},${s.premium_flower_cents},${q(s.about_text)},${q(s.announcement ?? '')},${q(s.announcement_link ?? '')}) on conflict (id) do nothing;\n`;

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("supabase/seed.sql écrit.");
