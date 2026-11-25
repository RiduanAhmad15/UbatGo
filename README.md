# 💊 UbatGo

**Understand Your Medicine, Fast.**

UbatGo is a simple, friendly, one-page medication guide for families in Singapore and Malaysia. Atuk (a grandfather in a black songkok) and his grandson in a "Z" cap help you:

1. Search for a medicine by brand or generic name, or by a symptom (partial matching, autocomplete and "Did you mean…?" spelling help)
   - Symptom searches show the top 5 related medicines from the table, with over-the-counter options first
   - Warning signs (e.g. chest pain, difficulty breathing) show emergency advice instead of medicines
2. See what it is used for and how it works
3. See common side effects and the body system it affects
4. Explore by category: 18 categories with the top 5 medicines for each, and conditions with descriptions, top 5 medicines and when to see a doctor
5. Read key safety information and when to get urgent help

> ⚠️ **Educational only.** UbatGo never diagnoses, prescribes or recommends doses, and does not replace a doctor or pharmacist. Always follow your prescription label.

## Changelog

- **1.0.4** – 18 categories (Common Symptoms first) with top 5 medicines per category and condition; new Mouth & Dental, Senior Health, Infections & Immunity and Cancer topics; Common Medicines moved below Safety; version shown on the mascot's shirt; security hardening (security headers / Content-Security-Policy, https-only reference links, pinned GitHub Actions, Dependabot), fix for older iPhones
- **1.0.3** – 1,008 medicine entries; 142 symptoms with Malay and Hokkien search terms; new Men's Health, Women's Health, Babies & Children and Serious & Rare Conditions categories; fertility, mental wellness and sleep topics; doctor-only and urgent symptom handling
- **1.0.2** – Symptom & pain search with top-3 medicine suggestions, spelling help, pain types per body area, emergency detection, new grandson mascot, removed Scan Medicine Box
- **1.0.1** – First release

## Tech stack

- Next.js 14.2.35 (App Router, static export) · TypeScript · TailwindCSS · shadcn/ui-style components
- Local JSON data (no login, no accounts, no tracking)

## Security

- Static site: no logins, forms, cookies or user data
- Security headers and Content-Security-Policy via `public/_headers` (Cloudflare) and a page-level policy (GitHub Pages)
- Reference links limited to `https://`
- GitHub Actions pinned to commit SHAs; Dependabot checks weekly (`.github/dependabot.yml`)

## Data

- Source table: `data/ubatgo_medicine_reference.txt` (pipe-delimited, 1,008 entries, one row per generic medicine + dosage form + route)
- `npm run data` converts it to `public/data/medicines.json` (also runs automatically on `npm run build`)
- Reference links point to verified HealthHub Singapore medication leaflets where available (`NOT AVAILABLE` otherwise)
- Content is general, label-style information without doses. It should be reviewed by a pharmacist before public release.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Deploy

### Cloudflare Workers

The `ubatgo` Worker builds from this repo on every push to `main` (`wrangler.jsonc` runs `npm run build` and serves `./out` as static assets).
Live at `https://ubatgo.ridbuildvalue.workers.dev`.

### GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys on every push to `main`.
In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

---

Built by **MohamedR** · Version **1.0.4** · 2026
