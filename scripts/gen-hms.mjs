#!/usr/bin/env node
// Regenerate data/hms-en.json.gz, the HMS message table bambu_hms uses.
//
// Source: hms_en.json.gz from ha-bambulab (MIT), which mirrors the texts Bambu Lab publishes for its printers:
//   https://github.com/greghesp/ha-bambulab/tree/main/custom_components/bambu_lab/pybambu/hms_error_text
// Usage: node scripts/gen-hms.mjs <path to hms_en.json.gz> <source commit sha>
// Same input -> same bytes (no date in the output), so a rerun can be compared with cmp.
// The upstream MIT notice ships beside the table as data/LICENSE-ha-bambulab; refresh it from the same commit.
//
// Output: { source, commit, codes: { "<16 hex, upper>": { "*": "<generic>", "<MODEL>": "<text>" } } }
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";

const [src, commit] = process.argv.slice(2);
if (!src || !commit) {
  console.error("usage: node scripts/gen-hms.mjs <hms_en.json.gz> <commit sha>");
  process.exit(1);
}
const raw = JSON.parse(gunzipSync(readFileSync(src)).toString("utf8"));
const hms = raw.device_hms;
if (!hms || typeof hms !== "object") throw new Error("no device_hms in source");

const codes = {};
for (const [key, msgs] of Object.entries(hms)) {
  const code = key.toUpperCase();
  if (!/^[0-9A-F]{16}$/.test(code)) continue;
  const entry = {};
  for (const [text, models] of Object.entries(msgs)) {
    const t = String(text).trim();
    if (!t) continue;
    if (!Array.isArray(models) || models.length === 0) entry["*"] ??= t;
    else for (const m of models) entry[String(m).toUpperCase().replace(/[^0-9A-Z]/g, "")] ??= t;
  }
  if (Object.keys(entry).length === 0) continue;
  entry["*"] ??= Object.values(entry)[0];
  codes[code] = entry;
}

const out = {
  source: "https://github.com/greghesp/ha-bambulab (custom_components/bambu_lab/pybambu/hms_error_text/hms_en.json.gz, MIT)",
  commit,
  codes,
};
mkdirSync(new URL("../data/", import.meta.url), { recursive: true });
const gz = gzipSync(Buffer.from(JSON.stringify(out)), { level: 9 });
writeFileSync(new URL("../data/hms-en.json.gz", import.meta.url), gz);
console.log(`wrote data/hms-en.json.gz: ${Object.keys(codes).length} codes, ${gz.length} bytes`);
