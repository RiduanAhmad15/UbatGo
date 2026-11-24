import type { Medicine } from "./types";
import { SYMPTOMS } from "./symptoms";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/** Optimal string alignment distance (Levenshtein + adjacent swaps), with an early cut-off. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array(b.length + 1).fill(0);
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  let pPrev = prev2;
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pPrev[j - 2] + 1);
      cur[j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    pPrev = prev;
    prev = cur;
  }
  return prev[b.length];
}

export type SpellTarget = { term: string; kind: "medicine" | "symptom"; id: string };

export function buildVocabulary(meds: Medicine[]): SpellTarget[] {
  const vocab = new Map<string, SpellTarget>();
  for (const m of meds) {
    for (const name of [m.medicine_name, ...m.alternative_names]) {
      const k = norm(name);
      if (k && !vocab.has(k)) vocab.set(k, { term: name, kind: "medicine", id: m.id });
    }
  }
  for (const s of SYMPTOMS) {
    for (const name of [s.label, ...s.synonyms]) {
      const k = norm(name);
      if (k && !vocab.has(k)) vocab.set(k, { term: name, kind: "symptom", id: s.id });
    }
  }
  return Array.from(vocab.entries()).map(([k, v]) => ({ ...v, key: k })) as (SpellTarget & { key: string })[];
}

/** True when the query exactly matches a known medicine, brand or symptom name. */
export function exactMatch(vocab: SpellTarget[], query: string): SpellTarget | null {
  const q = norm(query);
  return (vocab as (SpellTarget & { key: string })[]).find((v) => v.key === q) ?? null;
}

/** "Did you mean…?" suggestions for likely misspellings (also works mid-typing). */
export function didYouMean(vocab: SpellTarget[], query: string, limit = 3): SpellTarget[] {
  const q = norm(query);
  if (q.length < 4) return [];
  const max = q.length <= 5 ? 1 : q.length <= 9 ? 2 : 3;
  const scored: { t: SpellTarget; d: number }[] = [];
  for (const v of vocab as (SpellTarget & { key: string })[]) {
    // whole word, or the start of a longer name (user still typing)
    const whole = distance(q, v.key, max);
    const prefix = v.key.length > q.length ? distance(q, v.key.slice(0, q.length), max) + 0.5 : max + 1;
    const d = Math.min(whole, prefix);
    if (d <= max && d > 0) scored.push({ t: v, d });
  }
  scored.sort((a, b) => a.d - b.d || a.t.term.length - b.t.term.length);
  const seen = new Set<string>();
  const out: SpellTarget[] = [];
  for (const s of scored) {
    const key = s.t.kind + s.t.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s.t);
    if (out.length >= limit) break;
  }
  return out;
}
