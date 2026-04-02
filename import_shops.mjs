import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";
import { parse } from "csv-parse/sync";
import crypto from "crypto";

const DRY_RUN = process.argv.includes("--dry-run");

const supabase = createClient(
  "https://hqnsakexmqjtsewymbgk.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxbnNha2V4bXFqdHNld3ltYmdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwOTIyNjcsImV4cCI6MjA4OTY2ODI2N30.6nk1pI7_lmN0CRsar3WyXUGhhhL8ovvJKKLIZQlJYko"
);

function normalize(s) {
  if (!s) return "";
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}
function emptyToNull(v) { return (v === "" || v === undefined) ? null : v; }
function parseNum(v) { if (!v || v === "") return null; const n = Number(v); return isNaN(n) ? null : n; }
function parseBool(v) { if (!v || v === "") return null; return v.toLowerCase() === "true"; }

const raw = readFileSync("/tmp/import_shops.csv", "utf-8").replace(/^\uFEFF/, "");
const records = parse(raw, { columns: true, skip_empty_lines: true, relax_column_count: true });
console.log(`Total CSV rows: ${records.length}`);

const { data: existingShops, error: fetchErr } = await supabase
  .from("shops").select("id, name, area, sub_area, address, google_place_id, google_maps_url").limit(2000);
if (fetchErr) { console.error("Fetch error:", fetchErr); process.exit(1); }
console.log(`Existing shops in DB: ${existingShops.length}`);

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

  if (gPlaceId && existingPlaceIds.has(gPlaceId)) { skipped.push({ name, reason: "dup google_place_id" }); continue; }
  if (gMapsUrl && existingMapsUrls.has(gMapsUrl)) { skipped.push({ name, reason: "dup google_maps_url" }); continue; }
  if (area && existingNameArea.has(`${normalize(name)}|${normalize(area)}`)) { skipped.push({ name, reason: `dup name+area (${area})` }); continue; }
  if (subArea && existingNameSubArea.has(`${normalize(name)}|${normalize(subArea)}`)) { skipped.push({ name, reason: `dup name+sub_area` }); continue; }
  if (address && existingNameAddr.has(`${normalize(name)}|${normalize(address)}`)) { skipped.push({ name, reason: "dup name+address" }); continue; }

  const shopData = {
    id: emptyToNull(row.id) || crypto.randomUUID(),
    name, area, sub_area: subArea,
    description: emptyToNull(row.description),
    open_time: emptyToNull(row.open_time), close_time: emptyToNull(row.close_time),
    last_order_time: emptyToNull(row.last_order_time), phone: emptyToNull(row.phone),
    total_seats: parseNum(row.total_seats),
    average_budget_min: parseNum(row.average_budget_min), average_budget_max: parseNum(row.average_budget_max),
    is_active: parseBool(row.is_active) ?? true,
    google_maps_url: gMapsUrl, google_place_id: gPlaceId, address,
    rating: parseNum(row.rating), image_url: emptyToNull(row.image_url),
    video_url: emptyToNull(row.video_url), price_display: emptyToNull(row.price_display),
    categories: emptyToNull(row.categories) ? row.categories.split(",").map(c => c.trim()) : [],
    has_private_room: parseBool(row.has_private_room) ?? false,
    is_family_friendly: parseBool(row.is_family_friendly) ?? false,
    is_couple_friendly: parseBool(row.is_couple_friendly) ?? false,
    has_power_outlets: parseBool(row.has_power_outlets) ?? false,
    staff_count: parseNum(row.staff_count),
  };
  toInsert.push(shopData);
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
if (skipped.length > 0) { console.log("\nSkipped:"); skipped.forEach(s => console.log(`  ✗ ${s.name} — ${s.reason}`)); }
if (toInsert.length > 0) { console.log("\nTo insert:"); toInsert.forEach(s => console.log(`  ✓ ${s.name} (${s.area || "?"})`)); }

if (!DRY_RUN && toInsert.length > 0) {
  let inserted = 0;
  for (let i = 0; i < toInsert.length; i += 20) {
    const batch = toInsert.slice(i, i + 20);
    const { error } = await supabase.from("shops").insert(batch);
    if (error) console.error(`Batch error at ${i}:`, error);
    else inserted += batch.length;
  }
  console.log(`\nInserted: ${inserted} shops`);
}
