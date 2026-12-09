# 💊 UbatGo

**Understand Your Medicine, Fast.**

UbatGo is a clean, dark pastel blue, one-page health companion for families in Singapore and Malaysia. Three modes sit at the top:

1. **Check Medicine Info** – search by brand or generic name (autocomplete and "Did you mean…?" spelling help) to see uses, how it works, side effects, precautions, interactions and when to get urgent help; 
2. **Check Symptoms** – search symptoms in English, Malay or Hokkien and see the top 5 related medicines (over-the-counter first); explore 18 categories; warning signs show emergency advice instead of medicines
   - 🆕 **Joint pain & injuries** – Knee, Elbow, Ankle & Heel, Spine (neck & back), Hip and any joint: possible injury types (e.g. ACL/meniscus tear, tennis elbow, rolled ankle, slipped disc, hip fracture), how each feels, common causes, self-care, red flags and related medicines
3. 🆕 **Check Health Result** – pick an age range and gender (Male / Female / Did not wish to indicate), enter any of BMI (or weight + height), glucose, cholesterol (total, LDL, HDL, triglycerides), sodium, potassium, urea, creatinine, haemoglobin, white cell count and platelet count. Each filled result is explained in plain language against typical Singapore reference ranges; blank fields are skipped; numbers that look wrong for the chosen unit prompt the user to check the unit of measurement (mmol/L, mg/dL, µmol/L, g/dL, ×10⁹/L…). Numbers stay in the browser.

> ⚠️ **Educational only.** UbatGo never diagnoses, prescribes or recommends doses, and does not replace a doctor or pharmacist. Always follow your prescription label.

## Changelog

- **2.0.1** (Dec 2026) – Dark pastel blue (nurse-scrub) theme; the three modes are now capsule-pill shortcuts in different colour pairs; smaller, sleeker buttons and tiles; Common Medicines buttons removed; safety information moved to a small note at the bottom
- **1.1.0** (Dec 2026) – Streamlined, professional light-blue redesign with three top modes (Check Medicine Info, Check Symptoms, Check Health Result); new Health Result checker with Singapore reference ranges and unit checks; new Joint pain & injuries section; self-hosted Inter font; credit: built and developed by Mohd Riduan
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

---

Built and developed by **Mohd Riduan** · Dec 2026
