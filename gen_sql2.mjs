import { readFileSync, writeFileSync } from "fs";
import { parse } from "csv-parse/sync";
import crypto from "crypto";

function emptyToNull(v) { return (v === "" || v === undefined) ? null : v; }
function parseNum(v) { if (!v || v === "") return null; const n = Number(v); return isNaN(n) ? null : n; }
function sqlStr(v) { if (v === null) return "NULL"; return "'" + String(v).replace(/'/g, "''") + "'"; }
function sqlNum(v) { return v === null ? "NULL" : String(v); }

const raw = readFileSync("/tmp/import_shops.csv", "utf-8").replace(/^\uFEFF/, "");
const records = parse(raw, { columns: true, skip_empty_lines: true, relax_column_count: true });

const values = records.map(row => {
  const name = (row.name||"").trim();
  if (!name) return null;
  const id = crypto.randomUUID();
  const area = emptyToNull(row.area);
  const gmu = emptyToNull(row.google_maps_url);
  return `(${sqlStr(id)},${sqlStr(name)},${sqlStr(area)},NULL,NULL,${sqlStr(emptyToNull(row.open_time))},${sqlStr(emptyToNull(row.close_time))},NULL,NULL,${sqlNum(parseNum(row.total_seats))},${sqlNum(parseNum(row.average_budget_min))},${sqlNum(parseNum(row.average_budget_max))},TRUE,${sqlStr(gmu)},NULL,NULL,NULL,NULL,NULL,NULL,'{}',FALSE,FALSE,FALSE,FALSE,NULL)`;
}).filter(Boolean);

const sql = `INSERT INTO shops (id,name,area,sub_area,description,open_time,close_time,last_order_time,phone,total_seats,average_budget_min,average_budget_max,is_active,google_maps_url,google_place_id,address,rating,image_url,video_url,price_display,categories,has_private_room,is_family_friendly,is_couple_friendly,has_power_outlets,staff_count)
SELECT v.id::uuid,v.name,v.area,v.sub_area,v.description,v.open_time,v.close_time,v.last_order_time,v.phone,v.total_seats::int,v.average_budget_min::int,v.average_budget_max::int,v.is_active::bool,v.google_maps_url,v.google_place_id,v.address,v.rating::numeric,v.image_url,v.video_url,v.price_display,v.categories::text[],v.has_private_room::bool,v.is_family_friendly::bool,v.is_couple_friendly::bool,v.has_power_outlets::bool,v.staff_count::int
FROM (VALUES
${values.join(",\n")}
) AS v(id,name,area,sub_area,description,open_time,close_time,last_order_time,phone,total_seats,average_budget_min,average_budget_max,is_active,google_maps_url,google_place_id,address,rating,image_url,video_url,price_display,categories,has_private_room,is_family_friendly,is_couple_friendly,has_power_outlets,staff_count)
WHERE NOT EXISTS (
  SELECT 1 FROM shops s
  WHERE lower(trim(s.name)) = lower(trim(v.name))
  AND lower(trim(COALESCE(s.area,''))) = lower(trim(COALESCE(v.area,'')))
);`;

writeFileSync("/tmp/insert_sql2.txt", sql);
console.log(`Generated ${values.length} rows`);

// Validate all UUIDs
const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
values.forEach((v, i) => {
  const match = v.match(/'([^']+)'/);
  if (match && !uuidRegex.test(match[1])) console.log(`BAD UUID at row ${i}: ${match[1]}`);
});
console.log("UUID validation complete");
