// One-off migration: import products from a WooCommerce CSV export into
// Supabase. WooCommerce "variable" products explode into one row per
// "variation" here, because this schema has no variant table — each
// dosage/size becomes its own product row with its own price/stock/sku.
//
// Usage:
//   node scripts/import-products.mjs                        (dry run, no writes)
//   node scripts/import-products.mjs --commit                (writes to Supabase)
//   node scripts/import-products.mjs --commit --limit=5       (writes only first 5, for testing)
//   node scripts/import-products.mjs --csv="C:/path/to.csv"   (override source file)
import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import WebSocket from "ws";
import { createClient } from "@supabase/supabase-js";
import { v2 as cloudinary } from "cloudinary";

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
    // .env.local is optional if vars are already in the environment
  }
}

loadEnvLocal();

const args = process.argv.slice(2);
const commit = args.includes("--commit");
const limitArg = args.find((a) => a.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : Infinity;
const csvArg = args.find((a) => a.startsWith("--csv="));
const csvPath =
  csvArg?.split("=")[1] ??
  "C:/Users/HAREES COMPUTERS/Downloads/wc-product-export-7-8-2026-1786109581271.csv";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (commit && (!url || !serviceRoleKey)) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = commit
  ? createClient(url, serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } })
  : null;

if (commit) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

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

function parseMoney(v) {
  if (v === undefined || v === null || String(v).trim() === "") return null;
  const n = Number(String(v).trim());
  return Number.isFinite(n) ? n : null;
}

// --- Read + parse CSV -------------------------------------------------------
const raw = readFileSync(csvPath, "utf8");
const rows = parse(raw, {
  columns: true,
  bom: true,
  relax_column_count: true,
  skip_empty_lines: true,
});

console.log(`Parsed ${rows.length} CSV rows from ${csvPath}`);

const parentsById = new Map();
for (const row of rows) {
  if (row.Type === "variable") parentsById.set(row.ID, row);
}

// --- Build product tasks -----------------------------------------------------
const tasks = [];
const skipped = [];

for (const row of rows) {
  if (row.Type === "variable") continue; // parents are templates, not products themselves
  if (row.Type !== "variation" && row.Type !== "simple") continue;

  let parent = null;
  if (row.Type === "variation") {
    const parentId = (row.Parent || "").replace(/^id:/, "").trim();
    parent = parentsById.get(parentId);
    if (!parent) {
      skipped.push({ id: row.ID, name: row.Name, reason: `no matching parent (Parent="${row.Parent}")` });
      continue;
    }
  }

  const price = parseMoney(row["Regular price"]) ?? parseMoney(row["Sale price"]);
  if (price === null) {
    skipped.push({ id: row.ID, name: cleanText(row.Name), reason: "no usable price" });
    continue;
  }
  const salePrice = parseMoney(row["Sale price"]);
  const discountPrice = salePrice !== null && salePrice < price ? salePrice : null;

  const baseName = cleanText(parent ? parent.Name : row.Name);
  const ownName = cleanText(row.Name);
  const variantLabel = cleanText(row["Attribute 1 value(s)"] || "");

  let name;
  if (row.Type === "variation") {
    name = ownName && ownName !== baseName ? ownName : variantLabel ? `${baseName} - ${variantLabel}` : baseName;
  } else {
    name = ownName || baseName;
  }
  if (!name) {
    skipped.push({ id: row.ID, name: "(blank)", reason: "no name" });
    continue;
  }

  const description = row.Type === "variation" ? parent.Description || "" : row.Description || "";
  const shortDescription =
    row.Type === "variation" ? parent["Short description"] || "" : row["Short description"] || "";

  const categoryRaw =
    cleanText((row.Type === "variation" ? parent.Categories : row.Categories) || "")
      .split(",")[0]
      ?.trim() || "Uncategorized";

  const brand = cleanText((row.Type === "variation" ? parent.Brands : row.Brands) || "") || null;

  const rawImages = (row.Images || (parent ? parent.Images : "") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  // The source data never tracks a stock count — every row just has
  // "In stock? = 1" (unmanaged/unlimited inventory). Map that to a
  // reasonable placeholder count so products aren't imported as sold out.
  const stock = Number(row.Stock) || (row["In stock?"] === "1" ? 100 : 0);

  // SKU: use the row's own SKU if present, else resolve via the parent's
  // "Cat. No" attribute list, matched by index against the variant's own
  // attribute value (WooCommerce stores these as two parallel comma lists
  // on the parent row rather than on the variation itself).
  let sku = cleanText(row.SKU || "");
  if (!sku && parent) {
    const attr1List = (parent["Attribute 1 value(s)"] || "").split(",").map((s) => cleanText(s));
    const attr2List = (parent["Attribute 2 value(s)"] || "").split(",").map((s) => cleanText(s));
    const idx = attr1List.indexOf(variantLabel);
    if (idx !== -1 && attr2List[idx]) sku = attr2List[idx];
  }
  sku = sku || null;

  tasks.push({
    wooId: row.ID,
    name,
    description,
    shortDescription,
    price,
    discountPrice,
    sku,
    brand,
    stock,
    categoryRaw,
    images: rawImages,
  });
}

console.log(`Built ${tasks.length} product tasks (skipped ${skipped.length})`);
if (skipped.length) {
  console.log("Skipped rows:");
  for (const s of skipped) console.log(`  #${s.id} "${s.name}" — ${s.reason}`);
}

if (limit < tasks.length) tasks.length = limit;

if (!commit) {
  console.log("\n--- DRY RUN (no writes). Re-run with --commit to import for real. ---\n");
  for (const t of tasks.slice(0, 15)) {
    console.log(
      `#${t.wooId} "${t.name}" | price=${t.price} discount=${t.discountPrice} sku=${t.sku} stock=${t.stock} category="${t.categoryRaw}" images=${t.images.length}`
    );
  }
  console.log(`\n(showing first 15 of ${tasks.length})`);

  const skuCounts = new Map();
  for (const t of tasks) if (t.sku) skuCounts.set(t.sku, (skuCounts.get(t.sku) || 0) + 1);
  const dupeSkus = [...skuCounts.entries()].filter(([, n]) => n > 1);
  console.log(`\nDuplicate SKUs in source data: ${dupeSkus.length}`);
  if (dupeSkus.length) console.log(dupeSkus.slice(0, 20));

  const categoryCounts = new Map();
  for (const t of tasks) categoryCounts.set(t.categoryRaw, (categoryCounts.get(t.categoryRaw) || 0) + 1);
  console.log("\nProducts per category:", Object.fromEntries(categoryCounts));

  process.exit(0);
}

// --- Commit: ensure categories, then insert products + images --------------
const categoryIdByName = new Map();
{
  const { data: existingCats, error } = await supabase.from("categories").select("id,name");
  if (error) throw new Error(`Failed to load categories: ${error.message}`);
  // Keyed by slug, not raw name — slug is what's actually unique in the DB,
  // and it's what normalizes away cosmetic differences like
  // "Sarms Powders" vs "Sarms-powders" vs "PEPTIDES" all meaning the same category.
  for (const c of existingCats ?? []) categoryIdByName.set(slugify(c.name), c.id);
}

async function ensureCategory(name) {
  const slug = slugify(name);
  if (categoryIdByName.has(slug)) return categoryIdByName.get(slug);
  const { data, error } = await supabase
    .from("categories")
    .insert({ name, slug })
    .select("id")
    .single();
  if (error) throw new Error(`Category insert failed for "${name}" (slug "${slug}"): ${error.message}`);
  categoryIdByName.set(slug, data.id);
  console.log(`Created category "${name}"`);
  return data.id;
}

const { data: existingProducts, error: prodErr } = await supabase.from("products").select("slug, sku");
if (prodErr) throw new Error(`Failed to load existing products: ${prodErr.message}`);
const usedSlugs = new Set((existingProducts ?? []).map((p) => p.slug));
const usedSkus = new Set((existingProducts ?? []).map((p) => p.sku).filter(Boolean));

// Re-running this script must never create duplicate products. If a slug
// already exists (from a prior run of this script, or anything else),
// the whole product — including its images — is skipped, not renamed.
function claimSlug(base) {
  const slug = base || "product";
  if (usedSlugs.has(slug)) return null;
  usedSlugs.add(slug);
  return slug;
}

async function downloadAndUploadImage(imageUrl, folder) {
  const res = await fetch(imageUrl);
  if (!res.ok) throw new Error(`fetch failed: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  return await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "image" }, (err, result) => {
      if (err || !result) reject(err ?? new Error("Cloudinary upload returned no result"));
      else resolve({ url: result.secure_url, publicId: result.public_id });
    });
    stream.end(buf);
  });
}

let created = 0;
let failed = 0;
let alreadyExists = 0;
let imagesUploaded = 0;
let imagesFailed = 0;

for (const task of tasks) {
  try {
    const slug = claimSlug(slugify(task.name));
    if (!slug) {
      alreadyExists++;
      console.log(`[skip] "${task.name}" — already imported (slug exists)`);
      continue;
    }

    const categoryId = await ensureCategory(task.categoryRaw);

    let sku = task.sku;
    if (sku) {
      if (usedSkus.has(sku)) sku = null;
      else usedSkus.add(sku);
    }

    const { data: product, error } = await supabase
      .from("products")
      .insert({
        name: task.name,
        slug,
        short_description: task.shortDescription || null,
        description: task.description || null,
        price: task.price,
        discount_price: task.discountPrice,
        sku,
        brand: task.brand,
        stock: task.stock,
        featured: false,
        best_seller: false,
        status: "published",
        category_id: categoryId,
      })
      .select("id")
      .single();

    if (error) throw new Error(error.message);
    created++;
    console.log(`[${created}/${tasks.length}] created "${task.name}" (${slug})`);

    for (const imageUrl of task.images) {
      try {
        const img = await downloadAndUploadImage(imageUrl, `bno/products/${product.id}`);
        const { error: imgErr } = await supabase.from("product_images").insert({
          product_id: product.id,
          image_url: img.url,
          public_id: img.publicId,
        });
        if (imgErr) throw new Error(imgErr.message);
        imagesUploaded++;
      } catch (imgErr) {
        imagesFailed++;
        console.warn(`  image failed for "${task.name}": ${imgErr.message}`);
      }
    }
  } catch (err) {
    failed++;
    console.error(`FAILED "${task.name}" (woo id ${task.wooId}): ${err.message}`);
  }
}

console.log("\n=== Import summary ===");
console.log(`Products created:        ${created}`);
console.log(`Already imported (skip): ${alreadyExists}`);
console.log(`Products failed:         ${failed}`);
console.log(`Images uploaded:         ${imagesUploaded}`);
console.log(`Images failed:           ${imagesFailed}`);
