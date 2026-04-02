import { readFileSync } from "fs";
import { parse } from "csv-parse/sync";
import crypto from "crypto";
import { execSync } from "child_process";

function normalize(s) { return (s||"").toLowerCase().trim().replace(/\s+/g, " "); }
function emptyToNull(v) { return (v === "" || v === undefined) ? null : v; }
function parseNum(v) { if (!v || v === "") return null; const n = Number(v); return isNaN(n) ? null : n; }
function parseBool(v) { if (!v || v === "") return null; return v.toLowerCase() === "true"; }
function sqlStr(v) { if (v === null) return "NULL"; return "'" + String(v).replace(/'/g, "''") + "'"; }
function sqlNum(v) { return v === null ? "NULL" : String(v); }
function sqlBool(v) { return v === null ? "NULL" : (v ? "TRUE" : "FALSE"); }
function sqlArr(arr) { if (!arr || arr.length === 0) return "'{}'"; return "ARRAY[" + arr.map(a => sqlStr(a)).join(",") + "]::text[]"; }

const raw = readFileSync("/tmp/import_shops.csv", "utf-8").replace(/^\uFEFF/, "");
const records = parse(raw, { columns: true, skip_empty_lines: true, relax_column_count: true });

// Fetch existing shops via psql
const existingJson = execSync(`psql -t -A -c "SELECT json_agg(row_to_json(t)) FROM (SELECT id,name,area,sub_area,address,google_place_id,google_maps_url FROM shops) t"`, { encoding: "utf-8" }).trim();
const existingShops = JSON.parse(existingJson || "[]") || [];
console.log(`Existing: ${existingShops.length}, CSV: ${records.length}`);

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
  if (area && existingNameArea.has(`${normalize(name)}|${normalize(area)}`)) { skipped.push({ name, reason: `dup name+area` }); continue; }
  if (subArea && existingNameSubArea.has(`${normalize(name)}|${normalize(subArea)}`)) { skipped.push({ name, reason: "dup name+sub_area" }); continue; }
  if (address && existingNameAddr.has(`${normalize(name)}|${normalize(address)}`)) { skipped.push({ name, reason: "dup name+address" }); continue; }

  const id = emptyToNull(row.id) || crypto.randomUUID();
  toInsert.push({ id, name, area, sub_area: subArea, description: emptyToNull(row.description),
    open_time: emptyToNull(row.open_time), close_time: emptyToNull(row.close_time),
    last_order_time: emptyToNull(row.last_order_time), phone: emptyToNull(row.phone),
    total_seats: parseNum(row.total_seats), average_budget_min: parseNum(row.average_budget_min),
    average_budget_max: parseNum(row.average_budget_max), is_active: parseBool(row.is_active) ?? true,
    google_maps_url: gMapsUrl, google_place_id: gPlaceId, address,
    rating: parseNum(row.rating), image_url: emptyToNull(row.image_url),
    video_url: emptyToNull(row.video_url), price_display: emptyToNull(row.price_display),
    categories: emptyToNull(row.categories) ? row.categories.split(",").map(c=>c.trim()) : [],
    has_private_room: parseBool(row.has_private_room) ?? false,
    is_family_friendly: parseBool(row.is_family_friendly) ?? false,
    is_couple_friendly: parseBool(row.is_couple_friendly) ?? false,
    has_power_outlets: parseBool(row.has_power_outlets) ?? false,
    staff_count: parseNum(row.staff_count) });

  if (gPlaceId) existingPlaceIds.add(gPlaceId);
  if (gMapsUrl) existingMapsUrls.add(gMapsUrl);
  if (area) existingNameArea.add(`${normalize(name)}|${normalize(area)}`);
  if (subArea) existingNameSubArea.add(`${normalize(name)}|${normalize(subArea)}`);
  if (address) existingNameAddr.add(`${normalize(name)}|${normalize(address)}`);
}

console.log(`To insert: ${toInsert.length}, Skipped: ${skipped.length}`);
if (skipped.length) skipped.forEach(s => console.log(`  ✗ ${s.name} — ${s.reason}`));

if (toInsert.length > 0) {
  const values = toInsert.map(s => `(${sqlStr(s.id)},${sqlStr(s.name)},${sqlStr(s.area)},${sqlStr(s.sub_area)},${sqlStr(s.description)},${sqlStr(s.open_time)},${sqlStr(s.close_time)},${sqlStr(s.last_order_time)},${sqlStr(s.phone)},${sqlNum(s.total_seats)},${sqlNum(s.average_budget_min)},${sqlNum(s.average_budget_max)},${sqlBool(s.is_active)},${sqlStr(s.google_maps_url)},${sqlStr(s.google_place_id)},${sqlStr(s.address)},${sqlNum(s.rating)},${sqlStr(s.image_url)},${sqlStr(s.video_url)},${sqlStr(s.price_display)},${sqlArr(s.categories)},${sqlBool(s.has_private_room)},${sqlBool(s.is_family_friendly)},${sqlBool(s.is_couple_friendly)},${sqlBool(s.has_power_outlets)},${sqlNum(s.staff_count)})`).join(",\n");
  
  const sql = `INSERT INTO shops (id,name,area,sub_area,description,open_time,close_time,last_order_time,phone,total_seats,average_budget_min,average_budget_max,is_active,google_maps_url,google_place_id,address,rating,image_url,video_url,price_display,categories,has_private_room,is_family_friendly,is_couple_friendly,has_power_outlets,staff_count) VALUES ${values};`;
  
  const tmpSql = "/tmp/insert_shops.sql";
  const { writeFileSync } = await import("fs");
  writeFileSync(tmpSql, sql);
  
  try {
    const result = execSync(`psql -f ${tmpSql}`, { encoding: "utf-8" });
    console.log(`\n${result.trim()}`);
    console.log(`Successfully inserted ${toInsert.length} shops!`);
  } catch (e) {
    console.error("Insert failed:", e.stderr || e.message);
  }
}
