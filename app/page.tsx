"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mascot } from "@/components/Mascot";
import { MedicineCard } from "@/components/MedicineCard";
import { EmergencyBanner, SymptomPanel } from "@/components/SymptomPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { HealthCheck } from "@/components/HealthCheck";
import { JointGuide, NewBadge } from "@/components/JointGuide";
import { BODY_AREAS } from "@/lib/body-areas";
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

type Tab = "medicine" | "symptoms" | "health";

const TABS: { id: Tab; title: string; short: string; icon: string; isNew?: boolean; left: string; right: string; text: string }[] = [
  { id: "medicine", title: "Check Medicine Info", short: "Medicine", icon: "💊", left: "bg-gradient-to-b from-rose-400 to-rose-500", right: "bg-gradient-to-b from-rose-50 to-rose-100", text: "text-rose-900" },
  { id: "symptoms", title: "Check Symptoms", short: "Symptoms", icon: "🩺", left: "bg-gradient-to-b from-teal-400 to-teal-500", right: "bg-gradient-to-b from-teal-50 to-teal-100", text: "text-teal-900" },
  { id: "health", title: "Check Health Result", short: "Health Result", icon: "📋", isNew: true, left: "bg-gradient-to-b from-amber-300 to-amber-400", right: "bg-gradient-to-b from-violet-50 to-violet-100", text: "text-violet-900" },
];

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
  const [tab, setTab] = useState<Tab>("medicine");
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
    const h = window.location.hash.replace("#", "");
    if (h === "medicine" || h === "symptoms" || h === "health") setTab(h);
  }, []);

  const switchTab = (t: Tab) => {
    setTab(t);
    setView(null);
    setEmergency(null);
    setQuery("");
    setOpen(false);
    try {
      window.history.replaceState(null, "", `#${t}`);
    } catch {
      /* ignore */
    }
  };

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


  const areaInfo = BODY_AREAS.find((a) => a.key === area) ?? null;
  const areaSymptoms = areaInfo ? symptomsInArea(areaInfo.key) : [];
  const areaTop = useMemo(() => (area ? suggestForArea(meds, area) : []), [meds, area]);
  const areaSym = areaSymptoms.find((s) => s.id === areaSymptom) ?? null;
  const areaSuggestions = useMemo(() => (areaSym ? suggestForSymptom(meds, areaSym) : []), [meds, areaSym]);

  const searchBlock = (mode: "medicine" | "symptoms") => (
    <section aria-labelledby="search-h" className="flex flex-col gap-3">
      <div>
        <h2 id="search-h" className="text-lg font-bold text-ink">
          {mode === "medicine" ? "Search a medicine" : "Search a symptom"}
        </h2>
        <p className="text-sm text-slate-500">
          {mode === "medicine"
            ? "Type a brand or generic name, for example Panadol, Metformin or Amlodipine."
            : "Describe how you feel in English or Malay, for example “headache”, “sakit perut” or “knee pain”."}
        </p>
      </div>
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
            placeholder={mode === "medicine" ? "Search Panadol, Paracetamol, Metformin…" : "Search headache, cough, sakit perut, back pain…"}
            aria-label={mode === "medicine" ? "Search for a medicine" : "Search for a symptom"}
            role="combobox"
            aria-expanded={open && items.length > 0}
            aria-controls="suggestions"
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            className="h-11 rounded-full bg-white pl-11 text-sm shadow-soft"
          />
          <svg className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>

          {open && query.trim().length > 0 && (items.length > 0 || liveEmergency || dym.length > 0) && (
            <div id="suggestions" role="listbox" className="absolute left-0 right-0 top-full z-20 mt-2 max-h-[28rem] overflow-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-soft">
              {liveEmergency && (
                <p className="mb-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
                  🚑 {liveEmergency === "selfharm" ? "Need support? Call SOS 1767 (SG) or Befrienders KL 03-7627 2929 (MY)." : "Possible emergency: call 995 (SG) or 999 (MY)."}
                </p>
              )}
              {symHits.length > 0 && <p className="px-4 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">Symptoms</p>}
              {items.map((it, i) => (
                <div key={it.type === "symptom" ? `s-${it.symptom.id}` : `m-${it.hit.med.id}`}>
                  {it.type === "med" && (i === 0 || items[i - 1].type === "symptom") && (
                    <p className="px-4 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">Medicines</p>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pickItem(it)}
                    className={cn("flex w-full items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-left", i === active ? "bg-brand-soft" : "hover:bg-page")}
                  >
                    {it.type === "symptom" ? (
                      <>
                        <span>
                          <span className="font-semibold text-ink">{it.symptom.label}</span>
                          <span className="block text-sm text-slate-500">{it.symptom.noMeds ? (it.symptom.urgent ? "Warning sign: get medical help" : "Best checked by a doctor") : `See top ${TOP_N} related medicines`}</span>
                        </span>
                        <span className="shrink-0 text-xs font-medium text-slate-400">{BODY_AREAS.find((a) => a.key === it.symptom.area)?.title}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          <span className="font-semibold text-ink">{it.hit.med.medicine_name}</span>
                          {it.hit.matched !== it.hit.med.medicine_name && <span className="text-slate-500"> · {it.hit.matched}</span>}
                        </span>
                        <span className="shrink-0 text-xs font-medium text-slate-400">{it.hit.med.dosage_form}</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
              {weakMatch && dym.length > 0 && (
                <div className="px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-brand">Did you mean?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {dym.map((t) => (
                      <button key={t.kind + t.id + t.term} type="button" onClick={() => pickSpelling(t)} className="rounded-full bg-brand-soft px-3 py-1.5 text-sm font-semibold text-ink hover:bg-brand-200">
                        {t.term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <Button className="h-11 sm:px-7" onClick={() => runSearch(query)} disabled={meds.length === 0}>
          Search
        </Button>
      </div>

      <div className="min-h-[1.25rem] text-sm" aria-live="polite">
        {loadError ? (
          <p className="text-red-700">Sorry, the medicine list could not be loaded. Please refresh the page.</p>
        ) : meds.length === 0 ? (
          <p className="text-slate-500">Loading medicine list…</p>
        ) : exact ? (
          <p className="font-semibold text-brand-dark">
            ✓ “{exact.term}” found {exact.kind === "symptom" ? "as a symptom" : "in UbatGo"}
          </p>
        ) : query.trim().length >= 4 && weakMatch && dym.length > 0 ? (
          <p className="text-slate-600">
            Did you mean{" "}
            {dym.map((t, i) => (
              <span key={t.kind + t.id + t.term}>
                <button type="button" onClick={() => pickSpelling(t)} className="font-semibold text-brand-dark underline underline-offset-2">
                  {t.term}
                </button>
                {i < dym.length - 1 ? ", " : ""}
              </span>
            ))}
            ?
          </p>
        ) : (
          <p className="text-slate-400">
            {meds.length.toLocaleString()} medicine entries · {SYMPTOMS.length} symptoms · search by brand, generic name or symptom
          </p>
        )}
      </div>
    </section>
  );

  const resultsBlock = (
    <div ref={resultRef} className="flex scroll-mt-24 flex-col gap-4">
      {emergency && <EmergencyBanner kind={emergency} />}
      {view?.kind === "symptom" && (
        <>
          <SymptomPanel symptom={view.symptom} suggestions={view.suggestions} onOpen={(m) => showMed(m, view.symptom)} />
          {view.alsoMeds.length > 0 && (
            <Card className="p-5">
              <p className="font-semibold">Also matching medicine names</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {view.alsoMeds.map((h) => (
                  <button key={h.med.id} type="button" onClick={() => showMed(h.med)} className="rounded-full bg-brand-soft px-4 py-2 text-sm font-semibold hover:bg-brand-200">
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
            <button type="button" onClick={() => showSymptom(view.from as Symptom)} className="self-start rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-dark shadow-soft hover:border-brand">
              ← Back to {view.from.label}
            </button>
          )}
          <MedicineCard med={view.med} />
        </>
      )}
      {view?.kind === "results" && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-bold">
            {view.hits.length} match{view.hits.length > 1 ? "es" : ""} for “{view.q}”
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {view.hits.map((h) => (
              <button
                key={h.med.id}
                type="button"
                onClick={() => showMed(h.med)}
                className="rounded-2xl border border-slate-100 bg-page p-4 text-left transition hover:-translate-y-0.5 hover:border-brand hover:shadow-soft"
              >
                <p className="font-semibold">{h.med.medicine_name}</p>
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
          <p className="text-lg text-slate-700">
            We couldn&apos;t find <span className="font-semibold text-ink">“{view.q}”</span>.
          </p>
          {view.dym.length > 0 ? (
            <div className="mt-3">
              <p className="font-semibold text-ink">Did you mean:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {view.dym.map((t) => (
                  <button key={t.kind + t.id + t.term} type="button" onClick={() => pickSpelling(t)} className="rounded-full bg-brand-soft px-4 py-2 font-semibold text-ink hover:bg-brand-200">
                    {t.kind === "symptom" ? "🩺" : "💊"} {t.term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-1 text-slate-600">Try another spelling, the brand name on the box, or ask your pharmacist.</p>
          )}
        </Card>
      )}
    </div>
  );

  const sectionHead = (eyebrow: string, title: string, sub?: string, isNew?: boolean) => (
    <div className="mb-4">
      <div className="flex items-center gap-2">
        {isNew && <NewBadge />}
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>
      </div>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">{title}</h2>
      {sub && <p className="mt-1 text-slate-600">{sub}</p>}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top bar + hero in dark pastel blue */}
      <div className="bg-gradient-to-b from-brand-dark to-brand text-white">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-4 sm:px-6">
          <a href="#" onClick={(e) => { e.preventDefault(); switchTab("medicine"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-base ring-1 ring-white/25" aria-hidden>
              ✚
            </span>
            <span className="text-lg font-bold tracking-tight">
              Ubat<span className="text-brand-200">Go</span>
            </span>
          </a>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-100 ring-1 ring-white/20">v{APP_VERSION}</span>
        </header>

        <section className="mx-auto max-w-5xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8">
          <div className="flex items-center gap-6">
            <div className="flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-200">Understand your health, fast</p>
              <h1 className="mt-2 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Your pocket guide to medicines, symptoms and health results</h1>
              <p className="mt-2 max-w-xl text-sm text-brand-100">Plain-language information for Singapore and Malaysia. Educational only, not a diagnosis.</p>
            </div>
            <Mascot version={APP_VERSION} className="hidden w-36 shrink-0 sm:block lg:w-44" />
          </div>

          {/* Capsule shortcuts */}
          <nav aria-label="Choose what to check" className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {TABS.map((t) => {
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTab(t.id)}
                  aria-pressed={on}
                  title={t.title}
                  className={cn(
                    "relative flex h-11 items-stretch overflow-hidden rounded-full shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg",
                    on ? "ring-2 ring-white ring-offset-2 ring-offset-brand-dark" : "opacity-90 hover:opacity-100"
                  )}
                >
                  <span className={cn("flex w-12 items-center justify-center text-lg", t.left)} aria-hidden>
                    {t.icon}
                  </span>
                  <span className={cn("flex flex-1 items-center gap-2 pl-3 pr-5 text-sm font-semibold", t.right, t.text)}>
                    {t.title}
                    {t.isNew && <span className="rounded-full bg-brand px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-white">New</span>}
                  </span>
                  <span className="pointer-events-none absolute inset-x-5 top-[3px] h-2 rounded-full bg-white/30 blur-[1px]" aria-hidden />
                </button>
              );
            })}
          </nav>
        </section>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 pb-10 pt-7 sm:px-6">
        {/* ---------- Medicine ---------- */}
        {tab === "medicine" && (
          <>
            {searchBlock("medicine")}
            {resultsBlock}
          </>
        )}

        {/* ---------- Symptoms ---------- */}
        {tab === "symptoms" && (
          <>
            {searchBlock("symptoms")}
            {resultsBlock}
            <JointGuide
              meds={meds}
              onOpen={(m, from) => {
                setEmergency(null);
                showMed(m, from);
              }}
            />
            <section aria-labelledby="area-h">
              {sectionHead("Browse", "Explore by category", "Pick a category to see its top medicines, then tap a condition for more detail.")}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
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
                      "flex items-center gap-2 rounded-full border px-3 py-2 text-left transition hover:-translate-y-0.5",
                      area === a.key ? "border-brand bg-brand-soft ring-2 ring-brand" : "border-slate-200 bg-white hover:border-brand/50"
                    )}
                  >
                    <span className="text-base" aria-hidden>
                      {a.emoji}
                    </span>
                    <span className="text-xs font-semibold leading-snug text-ink">{a.title}</span>
                  </button>
                ))}
              </div>

              {areaInfo && (
                <Card className="mt-4 p-5 sm:p-6" aria-live="polite">
                  <h3 className="text-xl font-bold">
                    {areaInfo.emoji} {areaInfo.title}
                  </h3>
                  {areaTop.length > 0 && (
                    <div className="mt-4">
                      <p className="font-semibold text-ink">Top {areaTop.length} medicines in this category</p>
                      <p className="text-sm text-slate-500">Over-the-counter options are listed first. Tap one to learn more.</p>
                      <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {areaTop.map((t, i) => (
                          <li key={t.med.id}>
                            <button
                              type="button"
                              onClick={() => showMed(t.med, t.symptom)}
                              className="flex w-full items-start gap-3 rounded-xl border border-slate-100 bg-page p-3 text-left transition hover:border-brand"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
                              <span>
                                <span className="block font-semibold text-ink">{t.med.medicine_name}</span>
                                <span className="block text-sm text-slate-500">
                                  For {t.symptom.label.toLowerCase()} · {t.med.prescription_status === "OTC" ? "Over the counter" : t.med.prescription_status === "Supplement" ? "Supplement" : "Doctor's prescription"}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                  <p className="mt-6 font-semibold text-ink">Conditions in this category</p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {areaSymptoms.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setAreaSymptom(areaSymptom === s.id ? null : s.id)}
                        aria-expanded={areaSymptom === s.id}
                        className={cn(
                          "rounded-xl border p-4 text-left transition hover:border-brand",
                          areaSymptom === s.id ? "border-brand bg-brand-soft" : "border-slate-100 bg-page",
                          s.noMeds && s.urgent && "border-red-200 bg-red-50"
                        )}
                      >
                        <p className="font-semibold text-ink">
                          {s.noMeds && s.urgent ? "🚑 " : ""}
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
                  <p className="mt-4 rounded-xl bg-brand-soft p-4 text-sm text-slate-700">These symptoms may have many causes. Please consult a doctor or pharmacist for personalised advice.</p>
                </Card>
              )}
            </section>
          </>
        )}

        {/* ---------- Health result ---------- */}
        {tab === "health" && (
          <section aria-labelledby="health-h">
            <div className="mb-4">
              <div className="flex items-center gap-2">
                <NewBadge />
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Health result</p>
              </div>
              <h2 id="health-h" className="mt-1 text-2xl font-bold tracking-tight text-ink">
                Understand your health screening numbers
              </h2>
              <p className="mt-1 text-slate-600">Enter the numbers from your report. We explain each one in simple words and compare it with typical Singapore reference ranges.</p>
            </div>
            <HealthCheck />
          </section>
        )}

      </main>

      <footer className="border-t border-brand-100 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-5 text-xs leading-relaxed text-slate-500 sm:px-6">
          <p id="safety-h">
            <span className="font-semibold text-slate-600">⚠️ Important safety information: </span>
            UbatGo provides general health information only. It does not diagnose conditions or replace advice from qualified healthcare professionals.
            Medicine suggestions are for learning only; always check with a doctor or pharmacist and follow your prescription label. Seek immediate
            help for difficulty breathing, chest pain, a severe allergic reaction or loss of consciousness: call <strong>995</strong> (Singapore) or{" "}
            <strong>999</strong> (Malaysia).
          </p>
          <p>
            Medicine information adapted for education from public sources including{" "}
            <a className="font-semibold text-brand-dark underline underline-offset-2" href="https://www.healthhub.sg/medication-devices-and-treatment/medications" target="_blank" rel="noopener noreferrer">
              HealthHub Singapore
            </a>
            . Not medical advice.
          </p>
          <p className="text-center text-sm font-semibold text-ink">Built and developed by Mohd Riduan · Dec 2026 · Version {APP_VERSION}</p>
        </div>
      </footer>
    </div>
  );
}
