import type { Medicine } from "./types";
import { EMERGENCY_PATTERNS, SYMPTOMS, type Symptom } from "./symptoms";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim();

const STATUS_RANK: Record<string, number> = { OTC: 0, Supplement: 1, "Prescription-only": 2, Controlled: 3 };
const PARENTERAL = new Set(["Subcutaneous", "Intramuscular", "Intravenous"]);

const cmp = (a: number[], b: number[]) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
};

export type Suggestion = { med: Medicine; matchedCondition: string };

/** Ranks medicines from the table whose listed conditions match the given terms. */
export function suggestForTerms(meds: Medicine[], terms: string[], preferRoutes: string[] = [], limit = 5, exclude: string[] = []): Suggestion[] {
  const ex = exclude.map(norm);
  const t = terms.map(norm).filter(Boolean);
  if (t.length === 0) return [];
  const scored: { med: Medicine; cond: string; key: number[]; idx: number }[] = [];
  meds.forEach((med, idx) => {
    let best: { cond: string; key: number[] } | null = null;
    for (const c of med.conditions_treated) {
      const nc = norm(c);
      if (ex.some((e) => nc.includes(e))) continue;
      for (let ti = 0; ti < t.length; ti++) {
        if (!nc.includes(t[ti])) continue;
        // conditions with qualifiers (prevention, add-on, some cases) are less direct matches
        const qual = /prevention|add on|some cases|on advice|combination|off label/.test(nc) ? 1 : 0;
        const spec = nc.startsWith(t[ti]) ? 0 : 1;
        const key = [qual, ti, spec];
        if (best === null || cmp(key, best.key) < 0) best = { cond: c, key };
      }
    }
    if (best === null) return;
    const status = STATUS_RANK[med.prescription_status] ?? 4;
    const routePref = preferRoutes.length && !preferRoutes.includes(med.route) ? 1 : 0;
    const parenteral = PARENTERAL.has(med.route) ? 1 : 0;
    const [qual, ti, spec] = best.key;
    scored.push({ med, cond: best.cond, key: [qual, status, ti, routePref, parenteral, spec], idx });
  });
  scored.sort((a, b) => {
    for (let i = 0; i < a.key.length; i++) if (a.key[i] !== b.key[i]) return a.key[i] - b.key[i];
    return a.idx - b.idx;
  });
  const seen = new Set<string>();
  const out: Suggestion[] = [];
  for (const s of scored) {
    const name = s.med.medicine_name.toLowerCase();
    if (seen.has(name)) continue;
    seen.add(name);
    out.push({ med: s.med, matchedCondition: s.cond });
    if (out.length >= limit) break;
  }
  return out;
}

export const TOP_N = 5;

export function suggestForSymptom(meds: Medicine[], s: Symptom, limit = TOP_N): Suggestion[] {
  if (s.noMeds) return [];
  return suggestForTerms(meds, s.terms, s.preferRoutes, limit, s.exclude);
}

export type SymptomHit = { symptom: Symptom; score: number };

export function matchSymptoms(query: string, limit = 3): SymptomHit[] {
  const q = norm(query);
  if (q.length < 3) return [];
  const hits: SymptomHit[] = [];
  for (const s of SYMPTOMS) {
    let score = -1;
    for (const syn of [s.label, ...s.synonyms].map(norm)) {
      let sc = -1;
      if (syn === q) sc = 100;
      else if (syn.startsWith(q)) sc = 85;
      else if (q.includes(syn) && syn.length >= 4) sc = 75;
      else if (syn.split(" ").some((w) => w.startsWith(q))) sc = 60;
      else if (syn.includes(q)) sc = 45;
      score = Math.max(score, sc);
    }
    if (score >= 0) hits.push({ symptom: s, score });
  }
  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, limit);
}

export function detectEmergency(query: string): "emergency" | "selfharm" | null {
  // "food poisoning" is a stomach complaint, not a poisoning emergency
  const q = query.toLowerCase().replace(/food poisoning/g, "");
  for (const p of EMERGENCY_PATTERNS) if (p.re.test(q)) return p.kind;
  return null;
}

/** Symptoms shown under a category (main category or "also in"). */
export function symptomsInArea(area: string): Symptom[] {
  return SYMPTOMS.filter((s) => s.area === area || (s.alsoIn ?? []).includes(area));
}

/**
 * Top medicines across a whole category: takes each condition's best match in turn
 * (round-robin), so the list reflects the category's main conditions.
 */
export function suggestForArea(meds: Medicine[], area: string, limit = TOP_N): (Suggestion & { symptom: Symptom })[] {
  // Each condition's best matches, taken in rounds. Within a round, the category's own
  // conditions come before ones it shares ("also in"), and over-the-counter options first.
  const lists = symptomsInArea(area)
    .filter((s) => !s.noMeds)
    .map((s, i) => ({ s, i, primary: s.area === area ? 0 : 1, list: suggestForSymptom(meds, s, limit) }));
  const out: (Suggestion & { symptom: Symptom })[] = [];
  const seen = new Set<string>();
  for (let round = 0; round < limit && out.length < limit; round++) {
    const cands = lists
      .filter((l) => l.list[round])
      .map((l) => ({ l, sug: l.list[round] }))
      .sort(
        (a, b) =>
          a.l.primary - b.l.primary ||
          (STATUS_RANK[a.sug.med.prescription_status] ?? 4) - (STATUS_RANK[b.sug.med.prescription_status] ?? 4) ||
          a.l.i - b.l.i
      );
    for (const { l, sug } of cands) {
      const name = sug.med.medicine_name.toLowerCase();
      if (seen.has(name)) continue;
      seen.add(name);
      out.push({ ...sug, symptom: l.s });
      if (out.length >= limit) break;
    }
  }
  return out;
}
