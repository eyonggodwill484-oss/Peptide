// Re-derives short_description/description straight from the original CSV
// (not from the DB) and re-applies the current htmlToText() conversion,
// overwriting whatever's currently stored. Needed because a prior cleanup
// pass already stripped the HTML once with a slightly-off converter — the
// raw HTML is gone from the DB now, so there's nothing left to "re-strip"
// there. This re-runs the same product-matching logic as import-products.mjs
// (by slug) to find the right row to update.
//
// Usage:
//   node scripts/reclean-descriptions.mjs              (dry run)
//   node scripts/reclean-descriptions.mjs --commit      (writes to Supabase)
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
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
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
  csvArg?.split("=")[1] ??
  "C:/Users/HAREES COMPUTERS/Downloads/wc-product-export-7-8-2026-1786109581271.csv";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const supabase = createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cleanText(s) {
  if (!s) return "";
  return String(s).replace(/\u00C2/g, "").replace(/\s+/g, " ").trim();
}

const NAMED_ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  reg: "®", copy: "©", trade: "™", deg: "°", mdash: "—", ndash: "–",
  hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", micro: "µ",
};

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-zA-Z]+);/g, (m, name) => NAMED_ENTITIES[name] ?? m);
}

function htmlToText(html) {
  if (!html) return "";
  let s = String(html);
  s = s.replace(/\\n/g, "\n");
  s = s.replace(/<li[^>]*>\s*/gi, "\n- ");
  s = s.replace(/<\/(td|th)>/gi, " | ");
  s = s.replace(/<\/(p|div|h[1-6]|li|tr|table|ul|ol|blockquote)>/gi, "\n");
  s = s.replace(/<(?:br|hr)\b[^>]*>/gi, "\n");
  s = s.replace(/<[^>]+>/g, "");
  s = decodeEntities(s);
  s = s.replace(/Â/g, "");
  s = s
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim().replace(/\s*\|$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return s;
}

// --- Rebuild the same product tasks import-products.mjs built, so slugs match ---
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

  const description = row.Type === "variation" ? parent.Description || "" : row.Description || "";
  const shortDescription =
    row.Type === "variation" ? parent["Short description"] || "" : row["Short description"] || "";

  tasks.push({ slug: slugify(name), name, description, shortDescription });
}

console.log(`Rebuilt ${tasks.length} product tasks from CSV.`);

const { data: products, error } = await supabase.from("products").select("id, name, slug, short_description, description");
if (error) throw new Error(error.message);
const productsBySlug = new Map(products.map((p) => [p.slug, p]));

let matched = 0;
let changed = 0;
let unmatched = 0;

for (const task of tasks) {
  const product = productsBySlug.get(task.slug);
  if (!product) {
    unmatched++;
    continue;
  }
  matched++;

  const cleanShort = htmlToText(task.shortDescription) || null;
  const cleanLong = htmlToText(task.description) || null;

  if (cleanShort === product.short_description && cleanLong === product.description) continue;
  changed++;

  if (!commit) {
    if (changed <= 3) {
      console.log(`\n--- "${product.name}" ---`);
      console.log(`short_description: ${JSON.stringify(product.short_description)} -> ${JSON.stringify(cleanShort)}`);
      console.log(`description (first 200): ${JSON.stringify((cleanLong ?? "").slice(0, 200))}`);
    }
    continue;
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({ short_description: cleanShort, description: cleanLong })
    .eq("id", product.id);

  if (updateError) console.error(`FAILED "${product.name}": ${updateError.message}`);
}

console.log(`\nMatched by slug: ${matched}/${tasks.length} (unmatched: ${unmatched})`);
if (!commit) {
  console.log(`--- DRY RUN --- ${changed} products would be updated. Re-run with --commit to apply.`);
} else {
  console.log(`Updated ${changed} products.`);
}
