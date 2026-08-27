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

const rawData = [
  { product: "5-amino 1mq", variant: "5mg*10vials", price: 35 },
  { product: "5-amino 1mq", variant: "10mg*10vials", price: 45 },
  { product: "5-amino 1mq", variant: "50mg*10vials", price: 60 },

  { product: "ACE-031", variant: "1mg vial", price: 35 },
  { product: "ACE-031", variant: "5mg vial", price: 45 },
  { product: "ACE-031", variant: "10mg vial", price: 55 },

  { product: "Acetic acid solution", variant: "3ml vials", price: 35 },
  { product: "Acetic acid solution", variant: "10ml vials", price: 40 },

  { product: "Adamax", variant: "5mg vials", price: 25 },
  { product: "Adamax", variant: "10mg vials", price: 35 },

  { product: "Adipotide", variant: "2mg vials", price: 30 },
  { product: "Adipotide", variant: "5mg vials", price: 40 },
  { product: "Adipotide", variant: "10mg vials", price: 50 },

  { product: "AHK-CU", variant: "50mg vials", price: 45 },
  { product: "AHK-CU", variant: "100mg vials", price: 65 },

  { product: "Alprostadil", variant: "5mcg", price: 30 },
  { product: "Alprostadil", variant: "10mcg", price: 40 },
  { product: "Alprostadil", variant: "20mcg", price: 55 },
  { product: "Alprostadil", variant: "40mcg", price: 70 },

  { product: "AOD-9604", variant: "2mg*10vials", price: 30 },
  { product: "AOD-9604", variant: "5mg*10vials", price: 40 },
  { product: "AOD-9604", variant: "10mg*10vials", price: 55 },

  { product: "ARA-290", variant: "4mg vials", price: 35 },
  { product: "ARA-290", variant: "10mg vials", price: 45 },
  { product: "ARA-290", variant: "12mg vials", price: 55 },
  { product: "ARA-290", variant: "15mg vials", price: 60 },
  { product: "ARA-290", variant: "16mg vials", price: 75 },

  { product: "Bacteriostatic water", variant: "10ml vials", price: 20 },
  { product: "Bacteriostatic water", variant: "30ml vials", price: 30 },

  { product: "BPC-157", variant: "5mg vials", price: 25 },
  { product: "BPC-157", variant: "10mg vials", price: 35 },
  { product: "BPC-157", variant: "15mg vials", price: 40 },
  { product: "BPC-157", variant: "20mg vials", price: 60 },

  { product: "BPC-157 5mg + TB-500 5mg", variant: "10mg*10vials", price: 45 },
  { product: "BPC-157 5mg + TB-500 5mg", variant: "20mg*10vials", price: 70 },

  { product: "BPC157 10mg+GHK-CU 50mg", variant: "80mg*10vials", price: 50 },
  { product: "BPC157 10mg+GHK-CU 50mg", variant: "100mg*10vials", price: 75 },

  { product: "Cagrilintide", variant: "5mg vials", price: 35 },
  { product: "Cagrilintide", variant: "10mg vials", price: 55 },

  { product: "Cerebrolysin", variant: "1mg vial", price: 25 },
  { product: "Cerebrolysin", variant: "2.2mg vials", price: 35 },
  { product: "Cerebrolysin", variant: "5mg vials", price: 45 },
  { product: "Cerebrolysin", variant: "10mg vials", price: 50 },
  { product: "Cerebrolysin", variant: "30mg vials", price: 60 },
  { product: "Cerebrolysin", variant: "60mg vials", price: 70 },
  { product: "Cerebrolysin", variant: "1200mg vials", price: 80 },
  { product: "Cerebrolysin", variant: "2000mg vials", price: 100 },

  { product: "CJC-1295 Whitout DAC", variant: "2mg vials", price: 30 },
  { product: "CJC-1295 Whitout DAC", variant: "5mg vials", price: 40 },
  { product: "CJC-1295 Whitout DAC", variant: "10mg vials", price: 55 },

  { product: "CJC-1295 With DAC/Ipamorelin", variant: "2mg*10vials", price: 40 },
  { product: "CJC-1295 With DAC/Ipamorelin", variant: "5mg*10vials", price: 55 },

  { product: "Dermorphin", variant: "1mg vials", price: 25 },
  { product: "Dermorphin", variant: "5mg vials", price: 35 },
  { product: "Dermorphin", variant: "10mg vials", price: 45 },

  { product: "DSIP (Delta Sleep-Inducing Peptide)", variant: "2mg*10vials", price: 30 },
  { product: "DSIP (Delta Sleep-Inducing Peptide)", variant: "5mg*10vials", price: 45 },
  { product: "DSIP (Delta Sleep-Inducing Peptide)", variant: "10mg*10vials", price: 55 },
  { product: "DSIP (Delta Sleep-Inducing Peptide)", variant: "15mg*10vials", price: 70 },

  { product: "Epithalon( Epitalon)", variant: "10mg vials", price: 35 },
  { product: "Epithalon( Epitalon)", variant: "20mg vials", price: 45 },
  { product: "Epithalon( Epitalon)", variant: "25mg vials", price: 55 },
  { product: "Epithalon( Epitalon)", variant: "40mg vials", price: 65 },
  { product: "Epithalon( Epitalon)", variant: "50mg vials", price: 75 },

  { product: "Erythropoietin (Epo)", variant: "2000units/ml vials", price: 75 },
  { product: "Erythropoietin (Epo)", variant: "3000units/ml", price: 110 },
  { product: "Erythropoietin (Epo)", variant: "4000units/ml", price: 170 },
  { product: "Erythropoietin (Epo)", variant: "10,000units/ml", price: 220 },

  { product: "Follistatin 344", variant: "1mg*10vials", price: 80 },
  { product: "Follistatin 344", variant: "5mg*10vials", price: 160 },

  { product: "FOXO4-DRI", variant: "1mg", price: 80 },
  { product: "FOXO4-DRI", variant: "5mg", price: 95 },
  { product: "FOXO4-DRI", variant: "10mg", price: 120 },
  { product: "FOXO4-DRI", variant: "15mg", price: 180 },

  { product: "GDF-8", variant: "1mg*10vials", price: 45 },
  { product: "GDF-8", variant: "5mg*10vials", price: 60 },

  { product: "GHK-CU/Copper", variant: "50mg*10vials", price: 45 },
  { product: "GHK-CU/Copper", variant: "100mg*10vials", price: 80 },

  { product: "GHRP-2 (Growth Hormone-Releasing Peptide-2) Pralmorelin", variant: "2mg vials", price: 35 },
  { product: "GHRP-2 (Growth Hormone-Releasing Peptide-2) Pralmorelin", variant: "5mg vials", price: 45 },
  { product: "GHRP-2 (Growth Hormone-Releasing Peptide-2) Pralmorelin", variant: "10mg vials", price: 65 },

  { product: "GHRP-2 Acetate (Growth Hormone Releasing Peptide-2)", variant: "5mg*10vials", price: 30 },
  { product: "GHRP-2 Acetate (Growth Hormone Releasing Peptide-2)", variant: "10mg*10vials", price: 45 },
  { product: "GHRP-2 Acetate (Growth Hormone Releasing Peptide-2)", variant: "15mg*10vials", price: 60 },

  { product: "GHRP-6 Acetate (Growth Hormone Releasing Peptide-6)", variant: "5mg*10vials", price: 30 },
  { product: "GHRP-6 Acetate (Growth Hormone Releasing Peptide-6)", variant: "10mg*10vials", price: 40 },

  { product: "GLP-1 (Glucagon-Like Peptide-1)", variant: "5mg*10vials", price: 110 },
  { product: "GLP-1 (Glucagon-Like Peptide-1)", variant: "15mg*10vials", price: 150 },

  { product: "Glutathione", variant: "250-500mg", price: 35 },
  { product: "Glutathione", variant: "500-1000mg", price: 50 },

  { product: "Gonadorelin Acetate (GnRH)", variant: "2mg vials", price: 30 },
  { product: "Gonadorelin Acetate (GnRH)", variant: "5mg vials", price: 40 },
  { product: "Gonadorelin Acetate (GnRH)", variant: "25mg vials", price: 55 },
  { product: "Gonadorelin Acetate (GnRH)", variant: "100mg vials", price: 70 },

  { product: "HCG (Human Chorionic Gonadotropin)", variant: "5000IU*10vials", price: 40 },
  { product: "HCG (Human Chorionic Gonadotropin)", variant: "10000IU*10vials", price: 50 },

  { product: "Hexarelin Acetate", variant: "2mg*10vials", price: 35 },
  { product: "Hexarelin Acetate", variant: "5mg*10vials", price: 55 },

  { product: "HGH 191AA (Human Growth Hormone 191 Amino Acid) Somatropin", variant: "10IU", price: 25 },
  { product: "HGH 191AA (Human Growth Hormone 191 Amino Acid) Somatropin", variant: "15IU", price: 30 },
  { product: "HGH 191AA (Human Growth Hormone 191 Amino Acid) Somatropin", variant: "36IU", price: 40 },
  { product: "HGH 191AA (Human Growth Hormone 191 Amino Acid) Somatropin", variant: "60IU", price: 50 },
  { product: "HGH 191AA (Human Growth Hormone 191 Amino Acid) Somatropin", variant: "100IU", price: 60 },
  { product: "HGH 191AA (Human Growth Hormone 191 Amino Acid) Somatropin", variant: "150IU", price: 85 },

  { product: "HGH Fragments 176-191", variant: "2mg vials", price: 35 },
  { product: "HGH Fragments 176-191", variant: "5mg vials", price: 45 },
  { product: "HGH Fragments 176-191", variant: "10mg vials", price: 60 },

  { product: "HMG (Human Menopausal Gonadotropin)", variant: "75IU", price: 80 },
  { product: "HMG (Human Menopausal Gonadotropin)", variant: "150IU", price: 120 },

  { product: "Hyaluronic Acid", variant: "50mg", price: 20 },
  { product: "Hyaluronic Acid", variant: "80mg", price: 25 },
  { product: "Hyaluronic Acid", variant: "120mg", price: 35 },
  { product: "Hyaluronic Acid", variant: "200mg", price: 45 },
  { product: "Hyaluronic Acid", variant: "240mg", price: 55 },

  { product: "IGF-1 LR3 (Insulin-Like Growth Factor-1 Long Arg3)", variant: "1mg vials", price: 35 },
  { product: "IGF-1 LR3 (Insulin-Like Growth Factor-1 Long Arg3)", variant: "5mg vial", price: 45 },

  { product: "IGF-DES (IGF-1 DES 1-3)", variant: "1mg vials", price: 30 },
  { product: "IGF-DES (IGF-1 DES 1-3)", variant: "2mg vials", price: 45 },

  { product: "Insulin", variant: "3mg*10vials", price: 35 },
  { product: "Insulin", variant: "5mg*10vials", price: 45 },

  { product: "Ipamorelin", variant: "2mg*10vials", price: 25 },
  { product: "Ipamorelin", variant: "5mg*10vials", price: 35 },
  { product: "Ipamorelin", variant: "10mg*10vials", price: 45 },

  { product: "Kisspeptin-10", variant: "5mg*10vials", price: 45 },
  { product: "Kisspeptin-10", variant: "10mg*10vials", price: 55 },

  { product: "KPV", variant: "5mg*10vials", price: 30 },
  { product: "KPV", variant: "10mg*10vials", price: 40 },
  { product: "KPV", variant: "250mcg*60 capsules", price: 70 },
  { product: "KPV", variant: "500mcg*60capsules", price: 90 },

  { product: "LL37", variant: "1mg", price: 25 },
  { product: "LL37", variant: "5mg", price: 35 },
  { product: "LL37", variant: "10mg", price: 45 },
  { product: "LL37", variant: "25mg", price: 60 },

  { product: "Lyophilisate", variant: "Spasfon Lyoc (80 mg oral tablets)", price: 20 },
  { product: "Lyophilisate", variant: "Loperamide (2 mg lyophilized doses)", price: 30 },
  { product: "Lyophilisate", variant: "Trypsin Inhibitor Lyophilized Powder (250 mg)", price: 45 },
  { product: "Lyophilisate", variant: "Proteinase K Lyophilized (100 mg)", price: 60 },

  { product: "mazdutide", variant: "1mg vials", price: 20 },
  { product: "mazdutide", variant: "5mg vials", price: 35 },
  { product: "mazdutide", variant: "10mg vials", price: 45 },

  { product: "Melanotan", variant: "5mg vials", price: 35 },
  { product: "Melanotan", variant: "10mg vials", price: 45 },

  { product: "Melanotan 1", variant: "5mg vials", price: 25 },
  { product: "Melanotan 1", variant: "10mg vials", price: 35 },

  { product: "Melatonin", variant: "1mg-3mg*60-90 tabs", price: 15 },
  { product: "Melatonin", variant: "5mg*90-100 tabs", price: 25 },
  { product: "Melatonin", variant: "10-12mg*60-100 tabs", price: 35 },

  { product: "MGF ( Mechano Growth Factor)", variant: "2mg vial", price: 25 },
  { product: "MGF ( Mechano Growth Factor)", variant: "5mg vial", price: 40 },

  { product: "MOTS-c", variant: "10mg*10vials", price: 35 },
  { product: "MOTS-c", variant: "40mg*10vials", price: 45 },

  { product: "NAD+", variant: "100mg", price: 65 },
  { product: "NAD+", variant: "250mg", price: 80 },
  { product: "NAD+", variant: "300mg", price: 95 },
  { product: "NAD+", variant: "500mg", price: 120 },
  { product: "NAD+", variant: "750mg", price: 145 },
  { product: "NAD+", variant: "1000mg", price: 175 },
  { product: "NAD+", variant: "1500mg", price: 190 },

  { product: "Oxytocin Acetate", variant: "1mg*10vials", price: 25 },
  { product: "Oxytocin Acetate", variant: "2mg*10vials", price: 35 },
  { product: "Oxytocin Acetate", variant: "5mg*10vials", price: 45 },
  { product: "Oxytocin Acetate", variant: "10mg*10vials", price: 60 },

  { product: "P21", variant: "5mg vials", price: 25 },
  { product: "P21", variant: "10mg vials", price: 40 },

  { product: "PE22-28", variant: "5mg vials", price: 20 },
  { product: "PE22-28", variant: "8mg vials", price: 30 },
  { product: "PE22-28", variant: "10mg vials", price: 40 },

  { product: "PEG MGF (Pegylated Mechano Growth Factor)", variant: "2mg vials", price: 25 },
  { product: "PEG MGF (Pegylated Mechano Growth Factor)", variant: "5mg vials", price: 35 },

  { product: "PNC-27", variant: "5mg vial", price: 25 },
  { product: "PNC-27", variant: "10mg vial", price: 35 },
  { product: "PNC-27", variant: "25mg vial", price: 50 },

  { product: "PT-141", variant: "5mg vials", price: 25 },
  { product: "PT-141", variant: "10mg vial", price: 35 },
  { product: "PT-141", variant: "12mg vial", price: 50 },

  { product: "Selank", variant: "5mg*10vials", price: 25 },
  { product: "Selank", variant: "10mg*10vials", price: 35 },

  { product: "Semax", variant: "5mg vials", price: 30 },
  { product: "Semax", variant: "10mg vials", price: 45 },
  { product: "Semax", variant: "20mg vials", price: 55 },
  { product: "Semax", variant: "30mg vials", price: 70 },

  { product: "Sermorelin Acetate", variant: "2mg*10vials", price: 20 },
  { product: "Sermorelin Acetate", variant: "5mg*10vials", price: 30 },
  { product: "Sermorelin Acetate", variant: "10mg*10vials", price: 40 },

  { product: "SNAP-8", variant: "10mg vials", price: 25 },
  { product: "SNAP-8", variant: "100mg vials", price: 40 },
  { product: "SNAP-8", variant: "200mg vials", price: 55 },

  { product: "Somatropin", variant: "10IU vial", price: 20 },
  { product: "Somatropin", variant: "100IU vial", price: 30 },

  { product: "SS-31 ( elamipretide or Bendavia)", variant: "10mg vials", price: 25 },
  { product: "SS-31 ( elamipretide or Bendavia)", variant: "30mg vials", price: 40 },
  { product: "SS-31 ( elamipretide or Bendavia)", variant: "50mg vials", price: 55 },

  { product: "Survodutide", variant: "2mg vials", price: 20 },
  { product: "Survodutide", variant: "6mg vials", price: 35 },
  { product: "Survodutide", variant: "10mg vials", price: 45 },
  { product: "Survodutide", variant: "12mg vials", price: 60 },
  { product: "Survodutide", variant: "20mg vials", price: 80 },

  { product: "TB 500 ( Thymosin Beta-4 Acetate)", variant: "2mg*10vials", price: 25 },
  { product: "TB 500 ( Thymosin Beta-4 Acetate)", variant: "5mg*10vials", price: 35 },
  { product: "TB 500 ( Thymosin Beta-4 Acetate)", variant: "10mg*10vials", price: 55 },

  { product: "TB10mg+BPC5mg+GHK35mg", variant: "50mg*10vials", price: 25 },
  { product: "TB10mg+BPC5mg+GHK35mg", variant: "70mg*10vials", price: 35 },

  { product: "Tesamorelin", variant: "2mg*10vials", price: 20 },
  { product: "Tesamorelin", variant: "5mg*10vials", price: 30 },
  { product: "Tesamorelin", variant: "10mg*10vials", price: 45 },
  { product: "Tesamorelin", variant: "20mg*10vials", price: 55 },

  { product: "Thymalin", variant: "10mg", price: 25 },
  { product: "Thymalin", variant: "20mg", price: 35 },
  { product: "Thymalin", variant: "25mg", price: 50 },

  { product: "Thymosin", variant: "1mg vial", price: 25 },
  { product: "Thymosin", variant: "5mg vial", price: 40 },
  { product: "Thymosin", variant: "10mg vial", price: 65 },

  { product: "Triptorelin Acetate/GnRH Triptorelin", variant: "5mg", price: 20 },
  { product: "Triptorelin Acetate/GnRH Triptorelin", variant: "25mg", price: 35 },
  { product: "Triptorelin Acetate/GnRH Triptorelin", variant: "100mg", price: 60 },

  { product: "Vasoactive Intestinal", variant: "0.5mg vials", price: 15 },
  { product: "Vasoactive Intestinal", variant: "1mg vials", price: 20 },
  { product: "Vasoactive Intestinal", variant: "5mg vials", price: 30 },
  { product: "Vasoactive Intestinal", variant: "6mg vials", price: 45 },
  { product: "Vasoactive Intestinal", variant: "10mg vials", price: 65 },

  { product: "Argireline", variant: "5mg", price: 20 },
  { product: "Argireline", variant: "10mg", price: 30 },
  { product: "Argireline", variant: "50mg", price: 40 },
  { product: "Argireline", variant: "100mg", price: 55 },

  { product: "Botulinum Toxin", variant: "100iu/10vials", price: 180 }
];

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalize(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function main() {
  const isCommit = process.argv.includes('--commit');
  console.log(`Running in ${isCommit ? 'COMMIT' : 'DRY RUN'} mode...`);

  const { data: peptidesCat } = await supabase
    .from('categories')
    .select('id')
    .ilike('name', 'peptides')
    .single();

  if (!peptidesCat) {
    console.error('PEPTIDES category not found');
    return;
  }
  const categoryId = peptidesCat.id;

  const { data: dbProducts, error } = await supabase
    .from('products')
    .select('id, name, slug, price, category_id');

  if (error) {
    console.error('DB Fetch Error:', error);
    return;
  }

  console.log(`Fetched ${dbProducts.length} total products from DB.`);

  let updatedCount = 0;
  let createdCount = 0;
  let skippedCount = 0;

  for (const item of rawData) {
    const fullName = `${item.product} - ${item.variant}`;
    const targetSlug = slugify(fullName);
    const normFull = normalize(fullName);
    const normProd = normalize(item.product);
    const normVar = normalize(item.variant);

    // Try matching by exact slug, exact name, or normalized name
    let matched = dbProducts.find(
      p => p.slug === targetSlug || normalize(p.name) === normFull
    );

    // If not matched, try matching if p.name contains both prod & variant normalized
    if (!matched) {
      matched = dbProducts.find(
        p => normalize(p.name).includes(normProd) && normalize(p.name).includes(normVar)
      );
    }

    if (matched) {
      if (Number(matched.price) !== Number(item.price)) {
        console.log(`[UPDATE] "${matched.name}" (id: ${matched.id}): ${matched.price} -> €${item.price}`);
        if (isCommit) {
          const { error: updErr } = await supabase
            .from('products')
            .update({ price: item.price })
            .eq('id', matched.id);
          if (updErr) console.error(`Error updating ${matched.id}:`, updErr.message);
        }
        updatedCount++;
      } else {
        skippedCount++;
      }
    } else {
      console.log(`[CREATE] "${fullName}" -> €${item.price} (slug: ${targetSlug})`);
      if (isCommit) {
        const { data: newProd, error: crtErr } = await supabase
          .from('products')
          .insert({
            name: fullName,
            slug: targetSlug,
            price: item.price,
            stock: 100,
            status: 'published',
            category_id: categoryId,
            short_description: `High purity research grade ${item.product} (${item.variant}).`,
            description: `Premium quality ${item.product} variant (${item.variant}) supplied for laboratory research purposes.`,
          })
          .select('id')
          .single();

        if (crtErr) {
          console.error(`Error creating ${fullName}:`, crtErr.message);
        } else if (newProd) {
          // Add default fallback image for new product
          await supabase.from('product_images').insert({
            product_id: newProd.id,
            image_url: 'https://res.cloudinary.com/e3m3amzc/image/upload/v1785368737/wardiere/categories/hgdpinx8cyxnaajtujjk.webp',
            public_id: 'wardiere/categories/hgdpinx8cyxnaajtujjk',
          });
        }
      }
      createdCount++;
    }
  }

  console.log(`\n--- Summary ---`);
  console.log(`Updated: ${updatedCount}`);
  console.log(`Created: ${createdCount}`);
  console.log(`Unchanged/Skipped: ${skippedCount}`);
}

main();
