import WebSocket from 'ws';
globalThis.WebSocket = WebSocket;
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

function loadEnvLocal() {
  try {
    const contents = readFileSync('.env.local', 'utf8');
    for (const line of contents.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = value;
    }
  } catch {}
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('Missing env vars');
  process.exit(1);
}

const supabase = createClient(url, key);

// User's exact price rules
const priceRules = [
  { keywords: ["5-amino", "1mq"], dosage: "5mg", price: 35 },
  { keywords: ["5-amino", "1mq"], dosage: "10mg", price: 45 },
  { keywords: ["5-amino", "1mq"], dosage: "50mg", price: 60 },

  { keywords: ["ace-031"], dosage: "1mg", price: 35 },
  { keywords: ["ace-031"], dosage: "5mg", price: 45 },
  { keywords: ["ace-031"], dosage: "10mg", price: 55 },
  { keywords: ["ace-031"], dosage: "50mg", price: 92 },

  { keywords: ["acetic"], dosage: "3ml", price: 35 },
  { keywords: ["acetic"], dosage: "10ml", price: 40 },

  { keywords: ["adamax"], dosage: "5mg", price: 25 },
  { keywords: ["adamax"], dosage: "10mg", price: 35 },

  { keywords: ["adipotide"], dosage: "2mg", price: 30 },
  { keywords: ["adipotide"], dosage: "5mg", price: 40 },
  { keywords: ["adipotide"], dosage: "10mg", price: 50 },

  { keywords: ["ahk-cu"], dosage: "50mg", price: 45 },
  { keywords: ["ahk-cu"], dosage: "100mg", price: 65 },

  { keywords: ["alprostadil"], dosage: "5mcg", price: 30 },
  { keywords: ["alprostadil"], dosage: "10mcg", price: 40 },
  { keywords: ["alprostadil"], dosage: "20mcg", price: 55 },
  { keywords: ["alprostadil"], dosage: "40mcg", price: 70 },

  { keywords: ["aod"], dosage: "2mg", price: 30 },
  { keywords: ["aod"], dosage: "5mg", price: 40 },
  { keywords: ["aod"], dosage: "10mg", price: 55 },

  { keywords: ["ara-290"], dosage: "4mg", price: 35 },
  { keywords: ["ara-290"], dosage: "10mg", price: 45 },
  { keywords: ["ara-290"], dosage: "12mg", price: 55 },
  { keywords: ["ara-290"], dosage: "15mg", price: 60 },
  { keywords: ["ara-290"], dosage: "16mg", price: 75 },

  { keywords: ["bacteriostatic"], dosage: "3ml", price: 20 },
  { keywords: ["bacteriostatic"], dosage: "10ml", price: 20 },
  { keywords: ["bacteriostatic"], dosage: "30ml", price: 30 },
  { keywords: ["bac.water"], dosage: "3ml", price: 20 },
  { keywords: ["bac.water"], dosage: "10ml", price: 20 },
  { keywords: ["bac.water"], dosage: "30ml", price: 30 },

  { keywords: ["bpc-157", "tb-500"], dosage: "10mg", price: 45 },
  { keywords: ["bpc-157", "tb-500"], dosage: "20mg", price: 70 },
  { keywords: ["bpc", "tb"], dosage: "10mg", price: 45 },
  { keywords: ["bpc", "tb"], dosage: "20mg", price: 70 },

  { keywords: ["bpc", "ghk"], dosage: "80mg", price: 50 },
  { keywords: ["bpc", "ghk"], dosage: "100mg", price: 75 },

  { keywords: ["bpc"], dosage: "5mg", price: 25 },
  { keywords: ["bpc"], dosage: "10mg", price: 35 },
  { keywords: ["bpc"], dosage: "15mg", price: 40 },
  { keywords: ["bpc"], dosage: "20mg", price: 60 },

  { keywords: ["cagrilintide"], dosage: "5mg", price: 35 },
  { keywords: ["cagrilintide"], dosage: "10mg", price: 55 },

  { keywords: ["cerebrolysin"], dosage: "1mg", price: 25 },
  { keywords: ["cerebrolysin"], dosage: "2.2mg", price: 35 },
  { keywords: ["cerebrolysin"], dosage: "5mg", price: 45 },
  { keywords: ["cerebrolysin"], dosage: "10mg", price: 50 },
  { keywords: ["cerebrolysin"], dosage: "30mg", price: 60 },
  { keywords: ["cerebrolysin"], dosage: "60mg", price: 70 },

  { keywords: ["cjc-1295", "dac"], dosage: "2mg", price: 40 },
  { keywords: ["cjc-1295", "dac"], dosage: "5mg", price: 55 },
  { keywords: ["cjc-1295"], dosage: "2mg", price: 30 },
  { keywords: ["cjc-1295"], dosage: "5mg", price: 40 },
  { keywords: ["cjc-1295"], dosage: "10mg", price: 55 },

  { keywords: ["dermorphin"], dosage: "1mg", price: 25 },
  { keywords: ["dermorphin"], dosage: "5mg", price: 35 },
  { keywords: ["dermorphin"], dosage: "10mg", price: 45 },

  { keywords: ["dsip"], dosage: "2mg", price: 30 },
  { keywords: ["dsip"], dosage: "5mg", price: 45 },
  { keywords: ["dsip"], dosage: "10mg", price: 55 },
  { keywords: ["dsip"], dosage: "15mg", price: 70 },

  { keywords: ["epithalon"], dosage: "10mg", price: 35 },
  { keywords: ["epithalon"], dosage: "20mg", price: 45 },
  { keywords: ["epithalon"], dosage: "25mg", price: 55 },
  { keywords: ["epithalon"], dosage: "40mg", price: 65 },
  { keywords: ["epithalon"], dosage: "50mg", price: 75 },

  { keywords: ["erythropoietin"], dosage: "2000", price: 75 },
  { keywords: ["erythropoietin"], dosage: "3000", price: 110 },
  { keywords: ["erythropoietin"], dosage: "4000", price: 170 },
  { keywords: ["erythropoietin"], dosage: "10000", price: 220 },
  { keywords: ["epo"], dosage: "2000", price: 75 },
  { keywords: ["epo"], dosage: "3000", price: 110 },
  { keywords: ["epo"], dosage: "4000", price: 170 },
  { keywords: ["epo"], dosage: "10000", price: 220 },

  { keywords: ["follistatin"], dosage: "1mg", price: 80 },
  { keywords: ["follistatin"], dosage: "5mg", price: 160 },

  { keywords: ["foxo4"], dosage: "1mg", price: 80 },
  { keywords: ["foxo4"], dosage: "5mg", price: 95 },
  { keywords: ["foxo4"], dosage: "10mg", price: 120 },
  { keywords: ["foxo4"], dosage: "15mg", price: 180 },

  { keywords: ["gdf-8"], dosage: "1mg", price: 45 },
  { keywords: ["gdf-8"], dosage: "5mg", price: 60 },

  { keywords: ["ghk-cu"], dosage: "50mg", price: 45 },
  { keywords: ["ghk-cu"], dosage: "100mg", price: 80 },
  { keywords: ["ghk"], dosage: "50mg", price: 45 },
  { keywords: ["ghk"], dosage: "100mg", price: 80 },

  { keywords: ["ghrp-2"], dosage: "2mg", price: 35 },
  { keywords: ["ghrp-2"], dosage: "5mg", price: 30 },
  { keywords: ["ghrp-2"], dosage: "10mg", price: 45 },
  { keywords: ["ghrp-2"], dosage: "15mg", price: 60 },

  { keywords: ["ghrp-6"], dosage: "5mg", price: 30 },
  { keywords: ["ghrp-6"], dosage: "10mg", price: 40 },

  { keywords: ["glp-1"], dosage: "5mg", price: 110 },
  { keywords: ["glp-1"], dosage: "15mg", price: 150 },

  { keywords: ["glutathione"], dosage: "250", price: 35 },
  { keywords: ["glutathione"], dosage: "500", price: 50 },
  { keywords: ["glutathione"], dosage: "1000", price: 50 },
  { keywords: ["glutathione"], dosage: "1500", price: 50 },

  { keywords: ["gonadorelin"], dosage: "2mg", price: 30 },
  { keywords: ["gonadorelin"], dosage: "5mg", price: 40 },
  { keywords: ["gonadorelin"], dosage: "25mg", price: 55 },
  { keywords: ["gonadorelin"], dosage: "100mg", price: 70 },

  { keywords: ["hcg"], dosage: "5000iu", price: 40 },
  { keywords: ["hcg"], dosage: "10000iu", price: 50 },
  { keywords: ["hcg"], dosage: "5000", price: 40 },
  { keywords: ["hcg"], dosage: "10000", price: 50 },

  { keywords: ["hexarelin"], dosage: "2mg", price: 35 },
  { keywords: ["hexarelin"], dosage: "5mg", price: 55 },

  { keywords: ["hgh", "fragments"], dosage: "2mg", price: 35 },
  { keywords: ["hgh", "fragments"], dosage: "5mg", price: 45 },
  { keywords: ["hgh", "fragments"], dosage: "10mg", price: 60 },
  { keywords: ["hgh"], dosage: "10iu", price: 25 },
  { keywords: ["hgh"], dosage: "15iu", price: 30 },
  { keywords: ["hgh"], dosage: "36iu", price: 40 },
  { keywords: ["hgh"], dosage: "60iu", price: 50 },
  { keywords: ["hgh"], dosage: "100iu", price: 60 },
  { keywords: ["hgh"], dosage: "150iu", price: 85 },

  { keywords: ["hmg"], dosage: "75iu", price: 80 },
  { keywords: ["hmg"], dosage: "150iu", price: 120 },

  { keywords: ["hyaluronic"], dosage: "50mg", price: 20 },
  { keywords: ["hyaluronic"], dosage: "80mg", price: 25 },
  { keywords: ["hyaluronic"], dosage: "120mg", price: 35 },

  { keywords: ["igf-1", "lr3"], dosage: "1mg", price: 35 },
  { keywords: ["igf-1", "lr3"], dosage: "5mg", price: 45 },
  { keywords: ["igf", "des"], dosage: "1mg", price: 30 },
  { keywords: ["igf", "des"], dosage: "2mg", price: 45 },

  { keywords: ["insulin"], dosage: "3mg", price: 35 },
  { keywords: ["insulin"], dosage: "5mg", price: 45 },

  { keywords: ["ipamorelin"], dosage: "2mg", price: 25 },
  { keywords: ["ipamorelin"], dosage: "5mg", price: 35 },
  { keywords: ["ipamorelin"], dosage: "10mg", price: 45 },

  { keywords: ["kisspeptin"], dosage: "5mg", price: 45 },
  { keywords: ["kisspeptin"], dosage: "10mg", price: 55 },

  { keywords: ["kpv"], dosage: "5mg", price: 30 },
  { keywords: ["kpv"], dosage: "10mg", price: 40 },

  { keywords: ["ll37"], dosage: "1mg", price: 25 },
  { keywords: ["ll37"], dosage: "5mg", price: 35 },
  { keywords: ["ll37"], dosage: "10mg", price: 45 },

  { keywords: ["mazdutide"], dosage: "1mg", price: 20 },
  { keywords: ["mazdutide"], dosage: "5mg", price: 35 },
  { keywords: ["mazdutide"], dosage: "10mg", price: 45 },

  { keywords: ["melanotan", "1"], dosage: "5mg", price: 25 },
  { keywords: ["melanotan", "1"], dosage: "10mg", price: 35 },
  { keywords: ["melanotan"], dosage: "5mg", price: 35 },
  { keywords: ["melanotan"], dosage: "10mg", price: 45 },
  { keywords: ["mt-2"], dosage: "10mg", price: 45 },

  { keywords: ["melatonin"], dosage: "1mg", price: 15 },
  { keywords: ["melatonin"], dosage: "5mg", price: 25 },
  { keywords: ["melatonin"], dosage: "10mg", price: 35 },

  { keywords: ["peg", "mgf"], dosage: "2mg", price: 25 },
  { keywords: ["peg", "mgf"], dosage: "5mg", price: 35 },
  { keywords: ["mgf"], dosage: "2mg", price: 25 },
  { keywords: ["mgf"], dosage: "5mg", price: 40 },

  { keywords: ["mots-c"], dosage: "10mg", price: 35 },
  { keywords: ["mots-c"], dosage: "40mg", price: 45 },

  { keywords: ["nad"], dosage: "100mg", price: 65 },
  { keywords: ["nad"], dosage: "250mg", price: 80 },
  { keywords: ["nad"], dosage: "300mg", price: 95 },
  { keywords: ["nad"], dosage: "500mg", price: 120 },
  { keywords: ["nad"], dosage: "750mg", price: 145 },
  { keywords: ["nad"], dosage: "1000mg", price: 175 },

  { keywords: ["oxytocin"], dosage: "1mg", price: 25 },
  { keywords: ["oxytocin"], dosage: "2mg", price: 35 },
  { keywords: ["oxytocin"], dosage: "5mg", price: 45 },
  { keywords: ["oxytocin"], dosage: "10mg", price: 60 },

  { keywords: ["p21"], dosage: "5mg", price: 25 },
  { keywords: ["p21"], dosage: "10mg", price: 40 },

  { keywords: ["pe22-28"], dosage: "5mg", price: 20 },
  { keywords: ["pe22-28"], dosage: "8mg", price: 30 },
  { keywords: ["pe22-28"], dosage: "10mg", price: 40 },

  { keywords: ["pnc-27"], dosage: "5mg", price: 25 },
  { keywords: ["pnc-27"], dosage: "10mg", price: 35 },
  { keywords: ["pnc-27"], dosage: "25mg", price: 50 },

  { keywords: ["pt-141"], dosage: "5mg", price: 25 },
  { keywords: ["pt-141"], dosage: "10mg", price: 35 },
  { keywords: ["pt-141"], dosage: "12mg", price: 50 },

  { keywords: ["selank"], dosage: "5mg", price: 25 },
  { keywords: ["selank"], dosage: "10mg", price: 35 },

  { keywords: ["semax"], dosage: "5mg", price: 30 },
  { keywords: ["semax"], dosage: "10mg", price: 45 },
  { keywords: ["semax"], dosage: "20mg", price: 55 },
  { keywords: ["semax"], dosage: "30mg", price: 70 },

  { keywords: ["sermorelin"], dosage: "2mg", price: 20 },
  { keywords: ["sermorelin"], dosage: "5mg", price: 30 },
  { keywords: ["sermorelin"], dosage: "10mg", price: 40 },

  { keywords: ["snap-8"], dosage: "10mg", price: 25 },
  { keywords: ["snap-8"], dosage: "100mg", price: 40 },
  { keywords: ["snap-8"], dosage: "200mg", price: 55 },

  { keywords: ["somatropin"], dosage: "10iu", price: 20 },
  { keywords: ["somatropin"], dosage: "100iu", price: 30 },

  { keywords: ["ss-31"], dosage: "10mg", price: 25 },
  { keywords: ["ss-31"], dosage: "30mg", price: 40 },
  { keywords: ["ss-31"], dosage: "50mg", price: 55 },

  { keywords: ["survodutide"], dosage: "2mg", price: 20 },
  { keywords: ["survodutide"], dosage: "6mg", price: 35 },
  { keywords: ["survodutide"], dosage: "10mg", price: 45 },
  { keywords: ["survodutide"], dosage: "12mg", price: 60 },

  { keywords: ["tb", "500"], dosage: "2mg", price: 25 },
  { keywords: ["tb", "500"], dosage: "5mg", price: 35 },
  { keywords: ["tb", "500"], dosage: "10mg", price: 55 },
  { keywords: ["tb500"], dosage: "2mg", price: 25 },
  { keywords: ["tb500"], dosage: "5mg", price: 35 },
  { keywords: ["tb500"], dosage: "10mg", price: 55 },

  { keywords: ["tesamorelin"], dosage: "2mg", price: 20 },
  { keywords: ["tesamorelin"], dosage: "5mg", price: 30 },
  { keywords: ["tesamorelin"], dosage: "10mg", price: 45 },
  { keywords: ["tesamorelin"], dosage: "20mg", price: 55 },

  { keywords: ["thymalin"], dosage: "10mg", price: 25 },
  { keywords: ["thymalin"], dosage: "20mg", price: 35 },
  { keywords: ["thymalin"], dosage: "25mg", price: 50 },

  { keywords: ["thymosin"], dosage: "1mg", price: 25 },
  { keywords: ["thymosin"], dosage: "5mg", price: 40 },
  { keywords: ["thymosin"], dosage: "10mg", price: 65 },

  { keywords: ["triptorelin"], dosage: "2mg", price: 58 },
  { keywords: ["triptorelin"], dosage: "5mg", price: 20 },
  { keywords: ["triptorelin"], dosage: "25mg", price: 35 },

  { keywords: ["vasoactive"], dosage: "0.5mg", price: 15 },
  { keywords: ["vasoactive"], dosage: "1mg", price: 20 },
  { keywords: ["vasoactive"], dosage: "5mg", price: 30 },

  { keywords: ["argireline"], dosage: "5mg", price: 20 },
  { keywords: ["argireline"], dosage: "10mg", price: 30 },

  { keywords: ["botulinum"], dosage: "100iu", price: 180 }
];

function normalize(str) {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function main() {
  const isCommit = process.argv.includes('--commit');
  console.log(`Running in ${isCommit ? 'COMMIT' : 'DRY RUN'} mode...`);

  const { data: peptidesCat } = await supabase
    .from('categories')
    .select('id')
    .ilike('name', 'peptides')
    .single();

  const { data: weightCat } = await supabase
    .from('categories')
    .select('id')
    .ilike('name', '%weight%')
    .single();

  const categoryIds = [peptidesCat?.id, weightCat?.id].filter(Boolean);

  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, slug, price, category_id')
    .in('category_id', categoryIds);

  if (error) {
    console.error(error);
    return;
  }

  console.log(`Found ${products.length} existing products in target categories.`);

  let updatedCount = 0;

  for (const product of products) {
    const normName = normalize(product.name);

    // Find best matching price rule
    let matchedRule = null;

    for (const rule of priceRules) {
      const allKeywordsMatch = rule.keywords.every(kw => normName.includes(normalize(kw)));
      const dosageMatch = normName.includes(normalize(rule.dosage));

      if (allKeywordsMatch && dosageMatch) {
        matchedRule = rule;
        break;
      }
    }

    if (matchedRule) {
      console.log(`[MATCH] "${product.name}" (Current price: €${product.price}) -> Target price: €${matchedRule.price}`);
      if (Number(product.price) !== Number(matchedRule.price)) {
        if (isCommit) {
          await supabase
            .from('products')
            .update({ price: matchedRule.price })
            .eq('id', product.id);
        }
        updatedCount++;
      }
    } else {
      console.log(`[NO MATCH RULE] "${product.name}" (Current price: €${product.price})`);
    }
  }

  console.log(`\nSummary: ${updatedCount} products updated out of ${products.length}. NO new products created.`);
}

main();
