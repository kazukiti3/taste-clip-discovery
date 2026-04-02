import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import { parse } from "csv-parse/sync";
import crypto from "crypto";

const DRY_RUN = process.argv.includes("--dry-run");

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

function normalize(s) {
  if (!s) return "";
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}

function emptyToNull(v) {
  if (v === "" || v === undefined) return null;
  return v;
}

function parseNum(v) {
  if (!v || v === "") return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
}

function parseBool(v) {
  if (!v || v === "") return null;
  return v.toLowerCase() === "true";
}

// Read CSV
const raw = readFileSync("/tmp/import_shops.csv", "utf-8").replace(/^\uFEFF/, "");
const records = parse(raw, { columns: true, skip_empty_lines: true, relax_column_count: true });

console.log(`Total CSV rows: ${records.length}`);

// Fetch all existing shops
const { data: existingShops, error: fetchErr } = await supabase
  .from("shops")
  .select("id, name, area, sub_area, address, google_place_id, google_maps_url")
  .limit(2000);

if (fetchErr) { console.error("Failed to fetch shops:", fetchErr); process.exit(1); }
console.log(`Existing shops in DB: ${existingShops.length}`);

// Build lookup sets
const existingPlaceIds = new Set(existingShops.filter(s => s.google_place_id).map(s => s.google_place_id));
const existingMapsUrls = new Set(existingShops.filter(s => s.google_maps_url).map(s => s.google_maps_url));
const existingNameArea = new Set(existingShops.map(s => `${normalize(s.name)}|${normalize(s.area)}`));
const existingNameSubArea = new Set(existingShops.filter(s => s.sub_area).map(s => `${normalize(s.name)}|${normalize(s.sub_area)}`));
const existingNameAddr = new Set(existingShops.filter(s => s.address).map(s => `${normalize(s.name)}|${normalize(s.address)}`));

const toInsert = [];
const skipped = [];

for (const row of records) {
  const name = (row.name || "").trim();
  if (!name) { skipped.push({ name: "(empty)", reason: "No name" }); continue; }

  const gPlaceId = emptyToNull(row.google_place_id);
  const gMapsUrl = emptyToNull(row.google_maps_url);
  const area = emptyToNull(row.area);
  const subArea = emptyToNull(row.sub_area);
  const address = emptyToNull(row.address);

  // Duplicate checks in priority order
  if (gPlaceId && existingPlaceIds.has(gPlaceId)) {
    skipped.push({ name, reason: `Duplicate google_place_id: ${gPlaceId}` }); continue;
  }
  if (gMapsUrl && existingMapsUrls.has(gMapsUrl)) {
    skipped.push({ name, reason: `Duplicate google_maps_url` }); continue;
  }
  if (area && existingNameArea.has(`${normalize(name)}|${normalize(area)}`)) {
    skipped.push({ name, reason: `Duplicate name+area: ${area}` }); continue;
  }
  if (subArea && existingNameSubArea.has(`${normalize(name)}|${normalize(subArea)}`)) {
    skipped.push({ name, reason: `Duplicate name+sub_area: ${subArea}` }); continue;
  }
  if (address && existingNameAddr.has(`${normalize(name)}|${normalize(address)}`)) {
    skipped.push({ name, reason: `Duplicate name+address` }); continue;
  }

  const shopData = {
    id: emptyToNull(row.id) || crypto.randomUUID(),
    name,
    area,
    sub_area: subArea,
    description: emptyToNull(row.description),
    open_time: emptyToNull(row.open_time),
    close_time: emptyToNull(row.close_time),
    last_order_time: emptyToNull(row.last_order_time),
    phone: emptyToNull(row.phone),
    total_seats: parseNum(row.total_seats),
    average_budget_min: parseNum(row.average_budget_min),
    average_budget_max: parseNum(row.average_budget_max),
    is_active: parseBool(row.is_active) ?? true,
    google_maps_url: gMapsUrl,
    google_place_id: gPlaceId,
    address,
    rating: parseNum(row.rating),
    image_url: emptyToNull(row.image_url),
    video_url: emptyToNull(row.video_url),
    price_display: emptyToNull(row.price_display),
    categories: emptyToNull(row.categories) ? row.categories.split(",").map(c => c.trim()) : [],
    has_private_room: parseBool(row.has_private_room) ?? false,
    is_family_friendly: parseBool(row.is_family_friendly) ?? false,
    is_couple_friendly: parseBool(row.is_couple_friendly) ?? false,
    has_power_outlets: parseBool(row.has_power_outlets) ?? false,
    staff_count: parseNum(row.staff_count),
  };

  toInsert.push(shopData);
  // Update lookup sets to catch intra-CSV duplicates
  if (gPlaceId) existingPlaceIds.add(gPlaceId);
  if (gMapsUrl) existingMapsUrls.add(gMapsUrl);
  if (area) existingNameArea.add(`${normalize(name)}|${normalize(area)}`);
  if (subArea) existingNameSubArea.add(`${normalize(name)}|${normalize(subArea)}`);
  if (address) existingNameAddr.add(`${normalize(name)}|${normalize(address)}`);
}

console.log(`\n=== ${DRY_RUN ? "DRY RUN" : "LIVE"} REPORT ===`);
console.log(`CSV rows: ${records.length}`);
console.log(`To insert: ${toInsert.length}`);
console.log(`Skipped: ${skipped.length}`);

if (skipped.length > 0) {
  console.log("\nSkipped duplicates:");
  skipped.forEach(s => console.log(`  - ${s.name}: ${s.reason}`));
}

if (toInsert.length > 0) {
  console.log("\nShops to insert:");
  toInsert.forEach(s => console.log(`  + ${s.name} (${s.area || "no area"})`));
}

if (!DRY_RUN && toInsert.length > 0) {
  // Insert in batches of 20
  const batchSize = 20;
  let insertedCount = 0;
  for (let i = 0; i < toInsert.length; i += batchSize) {
    const batch = toInsert.slice(i, i + batchSize);
    const { error } = await supabase.from("shops").insert(batch);
    if (error) {
      console.error(`Batch insert error at ${i}:`, error);
    } else {
      insertedCount += batch.length;
    }
  }
  console.log(`\nInserted: ${insertedCount} shops`);
  
  // Output inserted IDs for enrichment
  const insertedIds = toInsert.map(s => s.id);
  console.log(`\nInserted IDs (for enrichment): ${JSON.stringify(insertedIds)}`);
} else if (DRY_RUN) {
  console.log("\n(Dry run - no changes made)");
}
