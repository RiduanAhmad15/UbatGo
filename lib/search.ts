import type { Medicine } from "./types";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

export type SearchHit = { med: Medicine; matched: string; score: number };

/** Partial, case-insensitive matching across generic and brand / alternative names. */
export function searchMedicines(meds: Medicine[], query: string, limit = 8): SearchHit[] {
  const q = norm(query);
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const med of meds) {
    const names = [med.medicine_name, ...med.alternative_names];
    let best: SearchHit | null = null;
    for (const name of names) {
      const n = norm(name);
      let score = -1;
      if (n === q) score = 100;
      else if (n.startsWith(q)) score = 80;
      else if (n.split(" ").some((w) => w.startsWith(q))) score = 60;
      else if (n.includes(q)) score = 40;
      if (score >= 0) {
        if (name === med.medicine_name) score += 5;
        if (!best || score > best.score) best = { med, matched: name, score };
      }
    }
    if (best) hits.push(best);
  }
  hits.sort((a, b) => b.score - a.score || a.med.medicine_name.localeCompare(b.med.medicine_name) || a.med.id.localeCompare(b.med.id));
  return hits.slice(0, limit);
}
