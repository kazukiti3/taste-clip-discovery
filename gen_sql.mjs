import { readFileSync, writeFileSync } from "fs";
import { parse } from "csv-parse/sync";
import crypto from "crypto";

function emptyToNull(v) { return (v === "" || v === undefined) ? null : v; }
function parseNum(v) { if (!v || v === "") return null; const n = Number(v); return isNaN(n) ? null : n; }
function sqlStr(v) { if (v === null) return "NULL"; return "'" + String(v).replace(/'/g, "''") + "'"; }
function sqlNum(v) { return v === null ? "NULL" : String(v); }
function sqlBool(v) { return v === null ? "NULL" : (v ? "TRUE" : "FALSE"); }

const raw = readFileSync("/tmp/import_shops.csv", "utf-8").replace(/^\uFEFF/, "");
const records = parse(raw, { columns: true, skip_empty_lines: true, relax_column_count: true });

const values = records.map(row => {
  const name = (row.name||"").trim();
  if (!name) return null;
  const id = emptyToNull(row.id) || crypto.randomUUID();
  const area = emptyToNull(row.area);
  const subArea = emptyToNull(row.sub_area);
  const desc = emptyToNull(row.description);
  const ot = emptyToNull(row.open_time);
  const ct = emptyToNull(row.close_time);
  const lot = emptyToNull(row.last_order_time);
  const phone = emptyToNull(row.phone);
  const ts = parseNum(row.total_seats);
  const bmin = parseNum(row.average_budget_min);
  const bmax = parseNum(row.average_budget_max);
  const gmu = emptyToNull(row.google_maps_url);
  const gpi = emptyToNull(row.google_place_id);
  const addr = emptyToNull(row.address);
  const rating = parseNum(row.rating);
  const iu = emptyToNull(row.image_url);
  const vu = emptyToNull(row.video_url);
  const pd = emptyToNull(row.price_display);

  return `(${sqlStr(id)},${sqlStr(name)},${sqlStr(area)},${sqlStr(subArea)},${sqlStr(desc)},${sqlStr(ot)},${sqlStr(ct)},${sqlStr(lot)},${sqlStr(phone)},${sqlNum(ts)},${sqlNum(bmin)},${sqlNum(bmax)},TRUE,${sqlStr(gmu)},${sqlStr(gpi)},${sqlStr(addr)},${sqlNum(rating)},${sqlStr(iu)},${sqlStr(vu)},${sqlStr(pd)},'{}',FALSE,FALSE,FALSE,FALSE,NULL)`;
}).filter(Boolean);

const sql = `INSERT INTO shops (id,name,area,sub_area,description,open_time,close_time,last_order_time,phone,total_seats,average_budget_min,average_budget_max,is_active,google_maps_url,google_place_id,address,rating,image_url,video_url,price_display,categories,has_private_room,is_family_friendly,is_couple_friendly,has_power_outlets,staff_count)\nSELECT * FROM (VALUES\n${values.join(",\n")}\n) AS v(id,name,area,sub_area,description,open_time,close_time,last_order_time,phone,total_seats,average_budget_min,average_budget_max,is_active,google_maps_url,google_place_id,address,rating,image_url,video_url,price_display,categories,has_private_room,is_family_friendly,is_couple_friendly,has_power_outlets,staff_count)\nWHERE NOT EXISTS (\n  SELECT 1 FROM shops s\n  WHERE lower(trim(s.name)) = lower(trim(v.name))\n  AND lower(trim(COALESCE(s.area,''))) = lower(trim(COALESCE(v.area,'')))\n);`;

writeFileSync("/tmp/insert_sql.txt", sql);
console.log(`Generated SQL for ${values.length} rows`);
console.log(sql.substring(0, 500) + "...");
