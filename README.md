# 💊 UbatGo

**Understand Your Medicine, Fast.**

UbatGo is a simple, friendly, one-page medication guide for families in Singapore and Malaysia. Atuk (a grandfather in a black songkok) and his granddaughter help you:

1. Search for a medicine by brand or generic name (partial matching + autocomplete)
2. See what it is used for and how it works
3. See common side effects and the body system it affects
4. Explore common concerns by body area
5. Read key safety information and when to get urgent help

> ⚠️ **Educational only.** UbatGo never diagnoses, prescribes or recommends doses, and does not replace a doctor or pharmacist. Always follow your prescription label.

## Tech stack

- Next.js 14 (App Router, static export) · TypeScript · TailwindCSS · shadcn/ui-style components
- Local JSON data (no login, no accounts, no tracking)

## Data

- Source table: `data/ubatgo_medicine_reference.txt` (pipe-delimited, 485 entries, one row per generic medicine + dosage form + route)
- `npm run data` converts it to `public/data/medicines.json` (also runs automatically on `npm run build`)
- Reference links point to verified HealthHub Singapore medication leaflets where available (`NOT AVAILABLE` otherwise)
- Content is general, label-style information without doses. It should be reviewed by a pharmacist before public release.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Deploy (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` builds and deploys on every push to `main`.
In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

---

Built by **MohamedR** · Version **1.0.1** · 2026
