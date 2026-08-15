#!/usr/bin/env node
/**
 * split.cjs — convert a cloned ln-dev7/logos-apps into the ylvault-icons layout.
 *
 * The upstream repo is flat: logos/<brand>.svg + categories/*.md. Each categories/
 * <cat>.md is an HTML table whose <code>cells</code> list every icon in that
 * category — this is the MOST COMPLETE source (it includes icons that upstream's
 * scripts/gen.py mapping omits, e.g. the Adobe suite & AWS service logos). This
 * script parses every categories/*.md and emits:
 *
 *   categories/<cat>/manifest.json + categories/<cat>/*.svg
 *
 * so YL Vault can import each folder as one searchable, grouped icon pack.
 *
 * Usage (from the repo root):
 *   node scripts\split.cjs --src ..\logos-apps --out logos
 *
 * Flags:
 *   --src <path>   path to the cloned upstream repo   (default: ../logos-apps)
 *   --out <path>   output directory                   (default: logos)
 *   --wordmark     ALSO copy *-wordmark.svg files      (default: skip them)
 *   --dry          print the plan without writing anything
 */
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] != null && !args[i + 1].startsWith('--') ? args[i + 1] : null;
};
const has = (name) => args.includes(name);

const SRC = path.resolve(flag('--src') || '../logos-apps');
const OUT = path.resolve(flag('--out') || 'logos');
const KEEP_WORDMARK = has('--wordmark');
const DRY = has('--dry');

// Friendly names: "open-ai" -> "Open AI" ; "aws-amplify" -> "AWS Amplify".
// Handles all-caps tokens so brand acronyms keep their casing.
function titleCase(key) {
  if (!key) return '';
  return key
    .split('-')
    .filter(Boolean)
    .map(w => {
      if (/^[A-Z0-9]+$/.test(w) && w.length <= 5) return w; // keep AWS, VSC, etc.
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');
}

function stripTitle(md) {
  const m = md.match(/^#\s+(.*)$/m);
  if (!m) return '';
  // Drop HTML tags, trailing "(NNN)" count, and leading emoji tokens.
  return m[1]
    .replace(/<[^>]*>/g, '')
    .replace(/\s*\((\d+)\)\s*$/, '')
    .replace(/^[^\w{']+/, '') // leading emoji
    .trim();
}

function main() {
  const mdDir = path.join(SRC, 'categories');
  if (!fs.existsSync(mdDir)) {
    console.error(`✖ No categories/ dir at ${mdDir}. Pass --src pointing at the cloned logos-apps repo.`);
    process.exit(1);
  }
  const logosDir = path.join(SRC, 'logos');
  if (!fs.existsSync(logosDir)) {
    console.error(`✖ No logos/ dir at ${logosDir}.`);
    process.exit(1);
  }

  // Read every <cat>.md -> { cat, title, icons[] }. Large categories are split
  // into fragments (corp.md, corp-2.md, corp-3.md) — merge them by base name.
  const groups = new Map(); // baseCat -> { base, title, icons[] }
  for (const f of fs.readdirSync(mdDir)) {
    if (!f.endsWith('.md')) continue;
    const md = fs.readFileSync(path.join(mdDir, f), 'utf8');
    // base cat key strips the -2, -3,... fragment suffix
    const base = f.replace(/\.md$/, '').replace(/-\d+$/, '');
    const codes = md.match(/<code>([^<]+)<\/code>/g) || [];
    const icons = codes.map(c => c.replace(/<\/?code>/g, '')).filter(Boolean);
    const existing = groups.get(base);
    if (existing) existing.icons.push(...icons);
    else groups.set(base, { cat: base, title: stripTitle(md) || base, icons });
  }
  const entries = [...groups.values()].sort((a, b) => a.cat.localeCompare(b.cat));

  let all = 0;
  for (const e of entries) {
    const list = KEEP_WORDMARK ? e.icons : e.icons.filter(i => !i.endsWith('-wordmark'));
    e.kept = list;
    all += list.length;
    console.log(`  ${e.cat.padEnd(8)} ${e.title} — ${list.length} icons`);
  }
  if (DRY) {
    console.log(`\nTOTAL (after wordmark filter): ${all}`);
    console.log('DRY RUN — nothing written.');
    return;
  }

  let copied = 0;
  let missing = 0;
  for (const e of entries) {
    const dir = path.join(OUT, e.cat);
    fs.mkdirSync(dir, { recursive: true });
    const manifest = {
      name: e.title,
      description: `${e.kept.length} brand icons — ${e.title}`,
      icons: {},
    };
    for (const k of e.kept) {
      const srcFile = path.join(logosDir, `${k}.svg`);
      if (!fs.existsSync(srcFile)) { missing++; continue; }
      fs.copyFileSync(srcFile, path.join(dir, `${k}.svg`));
      copied++;
      const catKw = e.title.toLowerCase().match(/[a-z0-9]+/g) || [];
      manifest.icons[k] = {
        name: titleCase(k),
        keywords: [e.cat, ...catKw.slice(0, 3)],
      };
    }
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  }

  console.log('\n✔ Done.');
  console.log(`Copied to categories : ${copied}`);
  console.log(`Missing source files : ${missing}`);
  console.log('Commit logos/ then import each folder in YL Vault.');
}

main();