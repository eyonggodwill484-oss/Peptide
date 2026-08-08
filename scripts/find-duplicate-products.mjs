// Finds products that are true duplicates: same source photo AND same
// price. This deliberately does NOT match on name alone (dosage variants
// share a name prefix and photo but have different prices — those are
// legitimate, not duplicates) and does NOT match on photo alone (many
// legitimate variants share a photo at different prices).
//
// Usage:
//   node scripts/find-duplicate-products.mjs              (report only, no writes)
//   node scripts/find-duplicate-products.mjs --commit       (deletes the extras, keeps one per group)
import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import WebSocket from "ws";
import { createClient } from "@supabase/supabase-js";

globalThis.WebSocket ??= WebSocket;

function loadEnvLocal() {
  try {
    const contents = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of contents.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch {
    // optional
  }
}
loadEnvLocal();

const commit = process.argv.includes("--commit");
const csvArg = process.argv.find((a) => a.startsWith("--csv="));
const csvPath =
  csvArg?.split("=")[1] ?? "C:/Users/HAREES COMPUTERS/Downloads/wc-product-export-7-8-2026-1786109581271.csv";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const supabase = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });

function slugify(input) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function cleanText(s) {
  if (!s) return "";
  return String(s).replace(/\u00C2/g, "").replace(/\s+/g, " ").trim();
}
function parseMoney(v) {
  if (v === undefined || v === null || String(v).trim() === "") return null;
  const n = Number(String(v).trim());
  return Number.isFinite(n) ? n : null;
}

// --- Rebuild tasks (slug, name, price, source image) from the CSV, same
// logic as import-products.mjs, so slugs match what's in the DB. ---
const raw = readFileSync(csvPath, "utf8");
const rows = parse(raw, { columns: true, bom: true, relax_column_count: true, skip_empty_lines: true });
const parentsById = new Map();
for (const row of rows) if (row.Type === "variable") parentsById.set(row.ID, row);

const tasks = [];
for (const row of rows) {
  if (row.Type !== "variation" && row.Type !== "simple") continue;
  let parent = null;
  if (row.Type === "variation") {
    const parentId = (row.Parent || "").replace(/^id:/, "").trim();
    parent = parentsById.get(parentId);
    if (!parent) continue;
  }
  const price = parseMoney(row["Regular price"]) ?? parseMoney(row["Sale price"]);
  if (price === null) continue;

  const baseName = cleanText(parent ? parent.Name : row.Name);
  const ownName = cleanText(row.Name);
  const variantLabel = cleanText(row["Attribute 1 value(s)"] || "");
  let name;
  if (row.Type === "variation") {
    name = ownName && ownName !== baseName ? ownName : variantLabel ? `${baseName} - ${variantLabel}` : baseName;
  } else {
    name = ownName || baseName;
  }
  if (!name) continue;

  const imageUrl = (row.Images || (parent ? parent.Images : "") || "").split(",")[0]?.trim() || null;

  tasks.push({ slug: slugify(name), name, price, imageUrl, wooId: row.ID });
}

// --- Group by (source image, price) ---
const groups = new Map();
for (const t of tasks) {
  if (!t.imageUrl) continue;
  const key = `${t.imageUrl}::${t.price}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(t);
}

const dupGroups = [...groups.values()].filter((g) => new Set(g.map((t) => t.slug)).size > 1);

console.log(`Found ${dupGroups.length} duplicate group(s) (same photo, same price, different product names):\n`);
for (const g of dupGroups) {
  console.log(`  Price $${g[0].price}, image ${g[0].imageUrl.split("/").pop()}:`);
  for (const t of g) console.log(`    - "${t.name}" (slug: ${t.slug})`);
  console.log();
}

if (dupGroups.length === 0) {
  console.log("Nothing to do.");
  process.exit(0);
}

// --- Match to actual DB rows by slug, decide which to keep (first by
// created_at) and which to delete. ---
const { data: dbProducts, error } = await supabase
  .from("products")
  .select("id, name, slug, price, created_at")
  .order("created_at", { ascending: true });
if (error) throw new Error(error.message);
const bySlug = new Map(dbProducts.map((p) => [p.slug, p]));

const toDelete = [];
for (const g of dupGroups) {
  const matched = g.map((t) => bySlug.get(t.slug)).filter(Boolean);
  if (matched.length < 2) continue; // one of them was never imported (no price etc.) — nothing to dedupe
  const [keep, ...rest] = matched.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  console.log(`KEEP "${keep.name}" (${keep.slug})`);
  for (const r of rest) {
    console.log(`  DELETE "${r.name}" (${r.slug})`);
    toDelete.push(r);
  }
}

console.log(`\n${toDelete.length} product(s) would be deleted.`);

if (!commit) {
  console.log("\n--- DRY RUN --- Re-run with --commit to actually delete.");
  process.exit(0);
}

for (const p of toDelete) {
  const { error: delErr } = await supabase.from("products").delete().eq("id", p.id);
  if (delErr) console.error(`FAILED to delete "${p.name}": ${delErr.message}`);
  else console.log(`Deleted "${p.name}" (${p.slug})`);
}
console.log(`\nDone. Deleted ${toDelete.length} duplicate product(s).`);
