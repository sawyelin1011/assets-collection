# assets-collection

A CDN-style asset repository for **YL Vault** (and any future project). Organized by
**asset family** at the top level, so new kinds of assets slot in without restructuring —
not just SVG logos.

```
assets-collection/
├─ logos/     ● brand icon packs   (20 category folders, 13,072 SVGs)  ← populated now
├─ scripts/   ● generators / tooling
└─ README.md
```

Future families can be added the same way: `icons/`, `fonts/`, `images/`,
`templates/`, `sounds/`, `illustrations/`, `json/` … Each is a self-contained
sub-tree with its own README + tooling.

## About `logos/`

Built from [ln-dev7/logos-apps](https://github.com/ln-dev7/logos-apps) (15k+ clean SVG
logos) and restructured to fit YL Vault's GitHub icon-pack importer. Each category is a
folder with a `manifest.json`:

```
logos/
├─ ai/        ai/*.svg + manifest.json    🤖 AI & Machine Learning
├─ lang/      lang/*.svg + manifest.json  💻 Languages & Runtimes
├─ fw/        fw/*.svg + manifest.json    ⚛️ Frameworks & UI Libraries
├─ dev/       dev/*.svg + manifest.json   🛠️ Dev Tools, CI/CD & Testing
├─ cloud/     cloud/*.svg + manifest.json ☁️ Cloud, Hosting & Infrastructure
├─ db/        db/*.svg + manifest.json    🗄️ Databases & Data
├─ design/    design/*.svg + manifest.json 🎨 Design & Creative
├─ social/    social/*.svg + manifest.json 💬 Social & Communication
├─ pay/       pay/*.svg + manifest.json   💳 Payments, Fintech & Crypto
├─ prod/      prod/*.svg + manifest.json  📋 Productivity & Collaboration
├─ shop/      shop/*.svg + manifest.json  🛒 E-commerce & CMS
├─ media/     media/*.svg + manifest.json 🎵 Media & Entertainment
├─ os/        os/*.svg + manifest.json    🖥️ OS, Platforms & Browsers
├─ mkt/       mkt/*.svg + manifest.json   📊 Analytics, Marketing & CRM
├─ sec/       sec/*.svg + manifest.json   🔐 Security & Identity
├─ web/       web/*.svg + manifest.json   🌐 Web Standards & Protocols
├─ corp/      corp/*.svg + manifest.json  🏢 Companies & Services
├─ flags/     flags/*.svg + manifest.json 🏳️ Flags & Nations
├─ sport/     sport/*.svg + manifest.json 🏆 Sport & Competitions
└─ other/     other/*.svg + manifest.json 📦 Others
```

Why this layout: YL Vault imports icons as **one folder = one icon pack**, rendered as a
collapsible, searchable grid. Grouping icons into category folders gives real grouping
in-app for free — no custom render code.

### manifest.json format

```jsonc
{
  "name": "AI & Machine Learning",          // pack title shown in the picker
  "description": "110 brand icons — AI & ML",
  "icons": {
    "openai": { "name": "OpenAI", "keywords": ["ai", "AI & Machine Learning", "opensource"] }
    // ... one per .svg (filename-as-key, minus extension)
  }
}
```

- `key` = SVG filename without `.svg` (must match the file).
- `name` = human-friendly label (searchable).
- `keywords` = extra search terms so the picker finds icons by category or alias.

### Regenerating `logos/`

The splitter does **not** hand-maintain categories (no mistakes). Upstream's
`scripts/gen.py` mapping omits some icons (Adobe suite, AWS services, Anaconda…), so the
splitter uses the **more complete per-category `categories/*.md` HTML tables** instead.

1. Clone the upstream once (kept out of commits via `.gitignore`):
   ```
   git clone --depth 1 https://github.com/ln-dev7/logos-apps.git ../logos-apps
   ```
2. Run the splitter (Node ≥ 18):
   ```
   node scripts/split.cjs --src ../logos-apps --out logos
   ```
   Flags: `--wordmark` (also copy `*-wordmark` logotypes), `--dry` (plan only).

## Adding a new asset family

1. Create `myfamily/` with your content + a `README.md` explaining the schema.
2. (Optional) add a generator to `scripts/`.
3. For YL Vault packs specifically, include a `manifest.json` in the folder so it imports
   with friendly names/search keywords.

## Using this as a CDN

Raw files are served by GitHub via `raw.githubusercontent.com`, e.g.:
```
https://raw.githubusercontent.com/<you>/assets-collection/main/logos/ai/openai.svg
```
Or, in YL Vault: **Collection modal → Custom icons / packs → Import from GitHub** →
repo `assets-collection`, path `logos/ai`, fetch.

## License

The code, structure & scripts are MIT. The SVG logos are **trademarks of their respective
owners** and are NOT covered by any open license — provided for convenience only. Check
each brand's guidelines before use. No organization/affiliation is claimed.