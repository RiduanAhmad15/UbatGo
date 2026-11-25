"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mascot } from "@/components/Mascot";
import { MedicineCard } from "@/components/MedicineCard";
import { EmergencyBanner, SymptomPanel } from "@/components/SymptomPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { BODY_AREAS, COMMON_MEDICINES } from "@/lib/body-areas";
import { searchMedicines, type SearchHit } from "@/lib/search";
import { SYMPTOMS, type Symptom } from "@/lib/symptoms";
import { detectEmergency, matchSymptoms, suggestForArea, suggestForSymptom, suggestForTerms, symptomsInArea, TOP_N, type Suggestion } from "@/lib/recommend";
import { APP_VERSION } from "@/lib/version";
import { buildVocabulary, didYouMean, exactMatch, type SpellTarget } from "@/lib/spell";
import type { Medicine } from "@/lib/types";
import { BASE_PATH, cn } from "@/lib/utils";


type View =
  | { kind: "med"; med: Medicine; from?: Symptom }
  | { kind: "symptom"; symptom: Symptom; suggestions: Suggestion[]; alsoMeds: SearchHit[] }
  | { kind: "results"; hits: SearchHit[]; q: string }
  | { kind: "none"; q: string; dym: SpellTarget[] };

type Item = { type: "symptom"; symptom: Symptom } | { type: "med"; hit: SearchHit };

export default function Home() {
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [view, setView] = useState<View | null>(null);
  const [emergency, setEmergency] = useState<"emergency" | "selfharm" | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [areaSymptom, setAreaSymptom] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${BASE_PATH}/data/medicines.json`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Medicine[]>;
      })
      .then(setMeds)
      .catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const vocab = useMemo(() => buildVocabulary(meds), [meds]);
  const symHits = useMemo(() => matchSymptoms(query, 3), [query]);
  const medHits = useMemo(() => searchMedicines(meds, query, 6), [meds, query]);
  const liveEmergency = useMemo(() => detectEmergency(query), [query]);
  const exact = useMemo(() => (query.trim() ? exactMatch(vocab, query) : null), [vocab, query]);
  const dym = useMemo(() => (exact ? [] : didYouMean(vocab, query, 3)), [vocab, query, exact]);
  const items: Item[] = useMemo(
    () => [...symHits.map((h) => ({ type: "symptom" as const, symptom: h.symptom })), ...medHits.map((h) => ({ type: "med" as const, hit: h }))],
    [symHits, medHits]
  );
  const weakMatch = symHits.every((h) => h.score < 60) && medHits.every((h) => h.score < 60);

  const scrollToResult = () => requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));

  const showMed = (med: Medicine, from?: Symptom) => {
    setView({ kind: "med", med, from });
    setOpen(false);
    scrollToResult();
  };

  const showSymptom = (symptom: Symptom, alsoMeds: SearchHit[] = []) => {
    setView({ kind: "symptom", symptom, suggestions: suggestForSymptom(meds, symptom), alsoMeds });
    setOpen(false);
    scrollToResult();
  };

  const runSearch = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    setOpen(false);
    setEmergency(detectEmergency(q));
    const syms = matchSymptoms(q, 3);
    const hits = searchMedicines(meds, q, 30);
    if (syms.length && (hits.length === 0 || syms[0].score >= hits[0].score)) {
      showSymptom(syms[0].symptom, hits.slice(0, 6));
      return;
    }
    if (hits.length === 1) {
      showMed(hits[0].med);
      return;
    }
    if (hits.length > 1) {
      setView({ kind: "results", hits, q });
      scrollToResult();
      return;
    }
    // Free-text fallback: look for the words in the medicines' listed uses
    const byUse = q.length >= 4 ? suggestForTerms(meds, [q]) : [];
    if (byUse.length) {
      const custom: Symptom = {
        id: "custom",
        area: "general",
        label: `“${q}”`,
        description: `Medicines in UbatGo whose listed uses mention “${q}”.`,
        synonyms: [],
        terms: [q],
        seeDoctor: ["Symptoms that are severe, unusual or getting worse", "Symptoms lasting more than a few days", "Any warning sign such as chest pain, difficulty breathing or confusion (call emergency services)"],
      };
      setView({ kind: "symptom", symptom: custom, suggestions: byUse, alsoMeds: [] });
      scrollToResult();
      return;
    }
    setView({ kind: "none", q, dym: didYouMean(vocab, q, 3) });
    scrollToResult();
  };

  const pickSpelling = (t: SpellTarget) => {
    setQuery(t.term);
    setEmergency(null);
    if (t.kind === "medicine") {
      const med = meds.find((m) => m.id === t.id);
      if (med) showMed(med);
    } else {
      const s = SYMPTOMS.find((x) => x.id === t.id);
      if (s) showSymptom(s);
    }
  };

  const pickItem = (it: Item) => {
    setEmergency(detectEmergency(query));
    if (it.type === "symptom") {
      setQuery(it.symptom.label);
      showSymptom(it.symptom);
    } else {
      setQuery(it.hit.med.medicine_name);
      showMed(it.hit.med);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && items[active]) pickItem(items[active]);
      else runSearch(query);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const openCommon = (id: string) => {
    const med = meds.find((m) => m.id === id);
    if (med) {
      setQuery(med.medicine_name);
      setEmergency(null);
      showMed(med);
    }
  };

  const areaInfo = BODY_AREAS.find((a) => a.key === area) ?? null;
  const areaSymptoms = areaInfo ? symptomsInArea(areaInfo.key) : [];
  const areaTop = useMemo(() => (area ? suggestForArea(meds, area) : []), [meds, area]);
  const areaSym = areaSymptoms.find((s) => s.id === areaSymptom) ?? null;
  const areaSuggestions = useMemo(() => (areaSym ? suggestForSymptom(meds, areaSym) : []), [meds, areaSym]);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
      {/* Header */}
      <header className="flex flex-col items-center text-center">
        <Mascot version={APP_VERSION} className="animate-bob w-64 drop-shadow-sm sm:w-80" />
        <h1 className="mt-2 text-5xl font-black tracking-tight sm:text-6xl">
          <span aria-hidden>💊 </span>
          <span className="text-emerald-brand">Ubat</span>
          <span className="text-sky-brand">Go</span>
        </h1>
        <p className="mt-2 text-sm font-extrabold uppercase tracking-[0.2em] text-orange-brand">Understand Your Medicine, Fast.</p>
        <p className="mt-3 max-w-xl text-lg text-slate-600">Learn about medicines in simple language.</p>
      </header>

      {/* Search */}
      <section aria-labelledby="search-h" className="flex flex-col gap-3">
        <h2 id="search-h" className="text-center text-base font-bold text-slate-600">
          Search a medicine name <span className="text-slate-400">or</span> a symptom like “headache”, “sakit perut” or “thau tia”
        </h2>
        <div ref={boxRef} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
                setActive(-1);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKey}
              placeholder="Search Panadol, Paracetamol, headache, cough..."
              aria-label="Search for a medicine or a symptom"
              role="combobox"
              aria-expanded={open && items.length > 0}
              aria-controls="suggestions"
              aria-autocomplete="list"
              autoComplete="off"
              spellCheck={false}
              className="h-16 pl-12 text-lg shadow-soft"
            />
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl" aria-hidden>
              🔍
            </span>

            {open && query.trim().length > 0 && (items.length > 0 || liveEmergency || dym.length > 0) && (
              <div id="suggestions" role="listbox" className="absolute left-0 right-0 top-full z-20 mt-2 max-h-[28rem] overflow-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-soft">
                {liveEmergency && (
                  <p className="mb-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-800">
                    🚑 {liveEmergency === "selfharm" ? "Need support? Call SOS 1767 (SG) or Befrienders KL 03-7627 2929 (MY)." : "Possible emergency: call 995 (SG) or 999 (MY)."}
                  </p>
                )}
                {symHits.length > 0 && <p className="px-4 pb-1 pt-2 text-xs font-black uppercase tracking-widest text-orange-brand">Symptoms</p>}
                {items.map((it, i) => (
                  <div key={it.type === "symptom" ? `s-${it.symptom.id}` : `m-${it.hit.med.id}`}>
                    {it.type === "med" && (i === 0 || items[i - 1].type === "symptom") && (
                      <p className="px-4 pb-1 pt-2 text-xs font-black uppercase tracking-widest text-emerald-dark">Medicines</p>
                    )}
                    <button
                      type="button"
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => pickItem(it)}
                      className={cn("flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left", i === active ? "bg-emerald-soft" : "hover:bg-page")}
                    >
                      {it.type === "symptom" ? (
                        <>
                          <span>
                            <span className="font-extrabold text-ink">🩺 {it.symptom.label}</span>
                            <span className="block text-sm text-slate-500">{it.symptom.noMeds ? (it.symptom.urgent ? "Warning sign: get medical help" : "Best checked by a doctor") : `See top ${TOP_N} related medicines`}</span>
                          </span>
                          <span className="shrink-0 text-xs font-bold text-slate-500">{BODY_AREAS.find((a) => a.key === it.symptom.area)?.title}</span>
                        </>
                      ) : (
                        <>
                          <span>
                            <span className="font-extrabold text-ink">💊 {it.hit.med.medicine_name}</span>
                            {it.hit.matched !== it.hit.med.medicine_name && <span className="text-slate-500"> · {it.hit.matched}</span>}
                          </span>
                          <span className="shrink-0 text-xs font-bold text-slate-500">{it.hit.med.dosage_form}</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
                {weakMatch && dym.length > 0 && (
                  <div className="px-4 py-3">
                    <p className="text-xs font-black uppercase tracking-widest text-sky-700">Did you mean?</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {dym.map((t) => (
                        <button key={t.kind + t.id + t.term} type="button" onClick={() => pickSpelling(t)} className="rounded-full bg-sky-soft px-3 py-1.5 text-sm font-bold text-ink hover:bg-sky-brand/20">
                          {t.term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          <Button size="lg" className="h-16" onClick={() => runSearch(query)} disabled={meds.length === 0}>
            🔍 Search
          </Button>
        </div>

        {/* spelling helper */}
        <div className="min-h-[1.5rem] text-sm" aria-live="polite">
          {loadError ? (
            <p className="text-red-700">Sorry, the medicine list could not be loaded. Please refresh the page.</p>
          ) : meds.length === 0 ? (
            <p className="text-slate-500">Loading medicine list…</p>
          ) : exact ? (
            <p className="font-bold text-emerald-dark">
              ✓ “{exact.term}” found {exact.kind === "symptom" ? "as a symptom" : "in UbatGo"}
            </p>
          ) : query.trim().length >= 4 && weakMatch && dym.length > 0 ? (
            <p className="text-slate-600">
              Did you mean{" "}
              {dym.map((t, i) => (
                <span key={t.kind + t.id + t.term}>
                  <button type="button" onClick={() => pickSpelling(t)} className="font-bold text-emerald-dark underline underline-offset-2">
                    {t.term}
                  </button>
                  {i < dym.length - 1 ? ", " : ""}
                </span>
              ))}
              ?
            </p>
          ) : (
            <p className="text-slate-500">{meds.length} medicine entries and {SYMPTOMS.length} symptoms · search by brand, generic name or symptom</p>
          )}
        </div>
      </section>

      {/* Results */}
      <div ref={resultRef} className="flex scroll-mt-6 flex-col gap-4">
        {emergency && <EmergencyBanner kind={emergency} />}
        {view?.kind === "symptom" && (
          <>
            <SymptomPanel symptom={view.symptom} suggestions={view.suggestions} onOpen={(m) => showMed(m, view.symptom)} />
            {view.alsoMeds.length > 0 && (
              <Card className="p-5">
                <p className="font-extrabold">Also matching medicine names</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {view.alsoMeds.map((h) => (
                    <button key={h.med.id} type="button" onClick={() => showMed(h.med)} className="rounded-full bg-emerald-soft px-4 py-2 text-sm font-bold hover:bg-emerald-brand/20">
                      {h.med.medicine_name} · {h.med.dosage_form}
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </>
        )}
        {view?.kind === "med" && (
          <>
            {view.from && (
              <button type="button" onClick={() => showSymptom(view.from as Symptom)} className="self-start rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-dark shadow-soft">
                ← Back to {view.from.label}
              </button>
            )}
            <MedicineCard med={view.med} />
          </>
        )}
        {view?.kind === "results" && (
          <Card className="p-6">
            <h2 className="mb-4 text-xl font-extrabold">
              {view.hits.length} match{view.hits.length > 1 ? "es" : ""} for “{view.q}”
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {view.hits.map((h) => (
                <button
                  key={h.med.id}
                  type="button"
                  onClick={() => showMed(h.med)}
                  className="rounded-2xl border-2 border-slate-100 bg-page p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-brand hover:shadow-soft"
                >
                  <p className="font-extrabold">{h.med.medicine_name}</p>
                  <p className="text-sm text-slate-500">
                    {h.med.dosage_form} · {h.med.purpose}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        )}
        {view?.kind === "none" && (
          <Card className="p-6">
            <div className="flex items-start gap-3">
              <span className="text-3xl" aria-hidden>
                👴
              </span>
              <div className="text-lg text-slate-700">
                <p>
                  Atuk couldn&apos;t find <span className="font-bold">“{view.q}”</span>.
                </p>
                {view.dym.length > 0 ? (
                  <div className="mt-3">
                    <p className="font-bold text-ink">Did you mean:</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {view.dym.map((t) => (
                        <button key={t.kind + t.id + t.term} type="button" onClick={() => pickSpelling(t)} className="rounded-full bg-emerald-soft px-4 py-2 text-base font-bold text-ink hover:bg-emerald-brand/20">
                          {t.kind === "symptom" ? "🩺" : "💊"} {t.term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="mt-1">Try another spelling, the brand name on the box, or ask your pharmacist.</p>
                )}
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Body areas */}
      <section aria-labelledby="area-h">
        <h2 id="area-h" className="mb-1 text-2xl font-black sm:text-3xl">
          🧭 Explore By Category
        </h2>
        <p className="mb-4 text-slate-600">Pick a category to see its top medicines, then tap a condition for more detail.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {BODY_AREAS.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => {
                setArea(area === a.key ? null : a.key);
                setAreaSymptom(null);
              }}
              aria-pressed={area === a.key}
              className={cn(
                "flex min-h-[7.5rem] flex-col items-start justify-between rounded-3xl p-4 text-left shadow-soft transition hover:-translate-y-1",
                a.tint,
                area === a.key && "ring-4 ring-emerald-brand"
              )}
            >
              <span className="text-3xl" aria-hidden>
                {a.emoji}
              </span>
              <span className="font-extrabold leading-snug">{a.title}</span>
            </button>
          ))}
        </div>

        {areaInfo && (
          <Card className="mt-4 p-6" aria-live="polite">
            <h3 className="text-xl font-extrabold">
              {areaInfo.emoji} {areaInfo.title}
            </h3>
            {areaTop.length > 0 && (
              <div className="mt-4">
                <p className="font-extrabold text-ink">Top {areaTop.length} medicines in this category</p>
                <p className="text-sm text-slate-500">Over-the-counter options are listed first. Tap one to learn more.</p>
                <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {areaTop.map((t, i) => (
                    <li key={t.med.id}>
                      <button
                        type="button"
                        onClick={() => showMed(t.med, t.symptom)}
                        className="flex w-full items-start gap-3 rounded-2xl border-2 border-slate-100 bg-page p-3 text-left transition hover:border-emerald-brand"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-brand text-sm font-black text-white">{i + 1}</span>
                        <span>
                          <span className="block font-extrabold text-ink">{t.med.medicine_name}</span>
                          <span className="block text-sm text-slate-600">
                            For {t.symptom.label.toLowerCase()} · {t.med.prescription_status === "OTC" ? "Over the counter" : t.med.prescription_status === "Supplement" ? "Supplement" : "Doctor's prescription"}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <p className="mt-6 font-extrabold text-ink">Conditions in this category</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {areaSymptoms.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setAreaSymptom(areaSymptom === s.id ? null : s.id)}
                  aria-expanded={areaSymptom === s.id}
                  className={cn(
                    "rounded-2xl border-2 p-4 text-left transition hover:border-emerald-brand",
                    areaSymptom === s.id ? "border-emerald-brand bg-emerald-soft" : "border-slate-100 bg-page",
                    s.noMeds && s.urgent && "border-red-200 bg-red-50"
                  )}
                >
                  <p className="font-extrabold text-ink">
                    {s.noMeds && s.urgent ? "🚑 " : "🩺 "}
                    {s.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{s.description}</p>
                </button>
              ))}
            </div>
            {areaSym && (
              <div className="mt-4">
                <SymptomPanel symptom={areaSym} suggestions={areaSuggestions} onOpen={(m) => showMed(m, areaSym)} compact />
              </div>
            )}
            <p className="mt-4 rounded-2xl bg-sky-soft p-4 text-slate-700">
              These symptoms may have many causes. Please consult a doctor or pharmacist for personalised advice.
            </p>
          </Card>
        )}
      </section>

      {/* Safety */}
      <section aria-labelledby="safety-h">
        <Card className="border-2 border-orange-brand/40 bg-orange-soft p-6 sm:p-8">
          <h2 id="safety-h" className="text-2xl font-black sm:text-3xl">
            ⚠️ Important Safety Information
          </h2>
          <div className="mt-3 space-y-2 text-base leading-relaxed text-slate-800 sm:text-lg">
            <p>This application provides general health information only.</p>
            <p>UbatGo does not diagnose conditions and does not replace advice from qualified healthcare professionals.</p>
            <p>Medicine suggestions for symptoms are for learning only. Always check with a doctor or pharmacist before taking a medicine.</p>
            <p>Always follow your prescription label and medication instructions.</p>
          </div>
          <p className="mt-4 font-extrabold">Seek immediate medical attention for:</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {["Difficulty breathing", "Chest pain", "Severe allergic reactions", "Loss of consciousness", "Serious symptoms"].map((s) => (
              <li key={s} className="flex items-center gap-2 rounded-xl bg-white/70 px-4 py-2 font-semibold">
                <span aria-hidden>🚑</span>
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-slate-700">In an emergency call 995 (Singapore) or 999 (Malaysia).</p>
        </Card>
      </section>

      {/* Common medicines */}
      <section aria-labelledby="common-h">
        <h2 id="common-h" className="mb-4 text-2xl font-black sm:text-3xl">
          ⭐ Common Medicines
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {COMMON_MEDICINES.map((c, i) => (
            <button
              key={c.label}
              type="button"
              onClick={() => openCommon(c.query)}
              disabled={meds.length === 0}
              className={cn(
                "rounded-3xl p-4 text-left shadow-soft transition hover:-translate-y-1 hover:shadow-lift disabled:opacity-60",
                i % 3 === 0 ? "bg-emerald-soft" : i % 3 === 1 ? "bg-sky-soft" : "bg-orange-soft"
              )}
            >
              <span className="text-2xl" aria-hidden>
                💊
              </span>
              <p className="mt-1 font-extrabold">{c.label}</p>
              <p className="text-sm text-slate-600">{c.hint}</p>
            </button>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
        <p>
          Medicine information adapted for education from public sources including{" "}
          <a className="font-bold text-emerald-dark underline" href="https://www.healthhub.sg/medication-devices-and-treatment/medications" target="_blank" rel="noopener noreferrer">
            HealthHub Singapore
          </a>
          . Not medical advice.
        </p>
        <p className="mt-2 font-bold text-ink">Built by MohamedR · Version {APP_VERSION} · 2026</p>
      </footer>
    </main>
  );
}
