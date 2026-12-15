#!/usr/bin/env node
/**
 * i18n audit for the DoctorDashboard namespace.   node scripts/i18n-check.mjs [messagesDir=messages] [srcDir=src]
 *  1. en / fa have exactly the same keys                          (missing in either language)
 *  2. the same ICU placeholders ({count}, {page}, ...) in both     (mismatched placeholders)
 *  3. every STATIC t("key") used in the source exists in BOTH      (missing translations -> raw keys on screen)
 *  4. every key the server can RETURN (errorKeys, zod messages) exists where the UI renders it   (dynamic t(`errors.${key}`))
 *  5. keys that nothing uses (informational)
 * Exit code 1 when 1-4 find something.
 */
import fs from "node:fs";
import path from "node:path";

const messagesDir = process.argv[2] ?? "messages";
const srcDir = process.argv[3] ?? "src";
const ROOT = "DoctorDashboard";

const load = (l) => JSON.parse(fs.readFileSync(path.join(messagesDir, `${l}.json`), "utf8"))[ROOT];
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${p}${k}.`) : [[`${p}${k}`, String(v)]]));
const en = new Map(flat(load("en"))), fa = new Map(flat(load("fa")));
const problems = [];
const report = (title, items) => { if (items.length) { problems.push(title); console.log(`\n✗ ${title} (${items.length})`); items.forEach((i) => console.log("   " + i)); } else console.log(`✓ ${title}`); };

// 1 + 2
report("keys missing in fa", [...en.keys()].filter((k) => !fa.has(k)));
report("keys missing in en", [...fa.keys()].filter((k) => !en.has(k)));
const ph = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
report("placeholder mismatch between en and fa", [...en].filter(([k, v]) => fa.has(k) && ph(v) !== ph(fa.get(k))).map(([k, v]) => `${k}: en[${ph(v)}] fa[${ph(fa.get(k))}]`));

// 3: static keys per useTranslations namespace
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(tsx?|jsx?)$/.test(f.name)) files.push(p); } })(srcDir);
const used = new Set(), missing = [];
const dynamic = [];
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  const hooks = [...text.matchAll(/const\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*["'`]([^"'`]+)["'`]\s*\)/g)];
  for (const [, fn, ns] of hooks) {
    if (!ns.startsWith(ROOT)) continue;
    const base = ns === ROOT ? "" : ns.slice(ROOT.length + 1) + ".";
    for (const m of text.matchAll(new RegExp(`\\b${fn}\\(\\s*(["'\`])([^"'\`]+)\\1`, "g"))) {
      if (m[2].includes("${")) { dynamic.push(`${path.basename(file)}: ${fn}(\`${m[2]}\`)`); continue; }
      const key = base + m[2]; used.add(key);
      for (const [lang, map] of [["en", en], ["fa", fa]]) if (!map.has(key)) missing.push(`${key}   (missing in ${lang}; used in ${path.basename(file)})`);
    }
  }
}
report("static t(\"…\") keys missing from the messages", missing);

// 4: server-returned keys that the UI renders through t(`errors.${key}`)
const ACTION_ERROR_KEYS = ["unauthorized", "forbidden", "invalidInput", "notFound", "invalidTransition", "alreadyPaid", "notBillable", "invalidAmount", "alreadyExists", "recordAlreadyExists", "patientNotFound", "ruleViolated", "saveFailed"];
const RECORD_FIELD_KEYS = ["medicationNameRequired", "dosageRequired", "frequencyRequired", "durationRequired", "medicationTooLong", "diagnosisRequired", "textTooLong", "tooManyMedications", "invalidPatient", "invalidAppointment"];
const need = {
  appointments: ACTION_ERROR_KEYS, earnings: ACTION_ERROR_KEYS,
  patientRecord: [...ACTION_ERROR_KEYS, ...RECORD_FIELD_KEYS],
  settings: ["invalidFee", "specialtyRequired", "unauthorized", "saveFailed"],
};
const serverMissing = [];
for (const [ns, keys] of Object.entries(need)) for (const k of keys) for (const [lang, map] of [["en", en], ["fa", fa]]) if (!map.has(`${ns}.errors.${k}`)) serverMissing.push(`${ns}.errors.${k}  (missing in ${lang})`);
report("server error keys with no translation", serverMissing);

// 5
const alwaysUsed = (k) => /^(.*\.)?(errors|status|gender|filters|ranges|greeting|pagination)\./.test(k) || /^nav\./.test(k);
const unused = [...en.keys()].filter((k) => !used.has(k) && !alwaysUsed(k));
console.log(`\nℹ ${unused.length} key(s) not found as a static t("…") call (dynamic keys are skipped): ${unused.slice(0, 15).join(", ")}${unused.length > 15 ? " …" : ""}`);
console.log(`ℹ ${dynamic.length} dynamic key call(s) need manual review: ${[...new Set(dynamic)].slice(0, 10).join(" | ")}`);
process.exit(problems.length ? 1 : 0);
