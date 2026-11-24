"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mascot } from "@/components/Mascot";
import { MedicineCard } from "@/components/MedicineCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BODY_AREAS, COMMON_MEDICINES } from "@/lib/body-areas";
import { searchMedicines, type SearchHit } from "@/lib/search";
import type { Medicine } from "@/lib/types";
import { BASE_PATH, cn } from "@/lib/utils";

const APP_VERSION = "1.0.1";

export default function Home() {
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState<Medicine | null>(null);
  const [results, setResults] = useState<SearchHit[] | null>(null);
  const [area, setArea] = useState<string | null>(null);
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

  const suggestions = useMemo(() => searchMedicines(meds, query, 8), [meds, query]);

  const show = (med: Medicine) => {
    setSelected(med);
    setResults(null);
    setOpen(false);
    setQuery(med.medicine_name);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const runSearch = () => {
    const hits = searchMedicines(meds, query, 30);
    setOpen(false);
    if (hits.length === 1) {
      show(hits[0].med);
      return;
    }
    setSelected(null);
    setResults(hits);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && suggestions[active]) show(suggestions[active].med);
      else runSearch();
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const openCommon = (id: string) => {
    const med = meds.find((m) => m.id === id);
    if (med) show(med);
  };

  const areaInfo = BODY_AREAS.find((a) => a.key === area) ?? null;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-12 px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
      {/* Header */}
      <header className="flex flex-col items-center text-center">
        <Mascot className="animate-bob w-64 drop-shadow-sm sm:w-80" />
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
        <h2 id="search-h" className="sr-only">
          Search medicine
        </h2>
        <div ref={boxRef} className="relative">
          <div className="flex flex-col gap-3 sm:flex-row">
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
                placeholder="Search Panadol, Paracetamol, Amoxicillin..."
                aria-label="Search for a medicine by brand or generic name"
                role="combobox"
                aria-expanded={open && suggestions.length > 0}
                aria-controls="suggestions"
                aria-autocomplete="list"
                autoComplete="off"
                className="h-16 pl-12 text-lg shadow-soft"
              />
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl" aria-hidden>
                🔍
              </span>
            </div>
            <Button size="lg" className="h-16" onClick={runSearch} disabled={meds.length === 0}>
              🔍 Search
            </Button>
            <Button size="lg" variant="outline" className="h-16" disabled title="Coming soon">
              📷 Scan Medicine Box
            </Button>
          </div>

          {open && query.trim() && suggestions.length > 0 && (
            <ul
              id="suggestions"
              role="listbox"
              className="absolute left-0 right-0 z-20 mt-2 max-h-96 overflow-auto rounded-2xl border border-slate-100 bg-white p-2 shadow-soft sm:right-[22rem]"
            >
              {suggestions.map((h, i) => (
                <li key={h.med.id} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => show(h.med)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left",
                      i === active ? "bg-emerald-soft" : "hover:bg-page"
                    )}
                  >
                    <span>
                      <span className="font-extrabold text-ink">{h.med.medicine_name}</span>
                      {h.matched !== h.med.medicine_name && <span className="text-slate-500"> · {h.matched}</span>}
                    </span>
                    <span className="shrink-0 text-xs font-bold text-slate-500">{h.med.dosage_form}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-sm text-slate-500">
          {loadError
            ? "Sorry, the medicine list could not be loaded. Please refresh the page."
            : meds.length > 0
              ? `${meds.length} medicine entries · search by brand or generic name`
              : "Loading medicine list…"}
        </p>
      </section>

      {/* Results */}
      <div ref={resultRef} className="scroll-mt-6">
        {results && !selected && (
          <Card className="p-6">
            {results.length === 0 ? (
              <div className="flex items-start gap-3">
                <span className="text-3xl" aria-hidden>
                  👴
                </span>
                <p className="text-lg text-slate-700">
                  Atuk couldn&apos;t find <span className="font-bold">“{query}”</span>. Try another spelling, the brand name on the box, or ask your pharmacist.
                </p>
              </div>
            ) : (
              <>
                <h2 className="mb-4 text-xl font-extrabold">
                  {results.length} match{results.length > 1 ? "es" : ""} for “{query}”
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {results.map((h) => (
                    <button
                      key={h.med.id}
                      type="button"
                      onClick={() => show(h.med)}
                      className="rounded-2xl border-2 border-slate-100 bg-page p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-brand hover:shadow-soft"
                    >
                      <p className="font-extrabold">{h.med.medicine_name}</p>
                      <p className="text-sm text-slate-500">
                        {h.med.dosage_form} · {h.med.purpose}
                      </p>
                    </button>
                  ))}
                </div>
              </>
            )}
          </Card>
        )}
        {selected && <MedicineCard med={selected} />}
      </div>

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

      {/* Body areas */}
      <section aria-labelledby="area-h">
        <h2 id="area-h" className="mb-4 text-2xl font-black sm:text-3xl">
          🧍 Explore By Body Area
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {BODY_AREAS.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => setArea(area === a.key ? null : a.key)}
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
            <p className="mt-3 font-bold text-slate-700">Common concerns:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {areaInfo.concerns.map((c) => (
                <Badge key={c} variant="slate" className="px-4 py-2 text-sm">
                  {c}
                </Badge>
              ))}
            </div>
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

      <footer className="border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
        <p>
          Medicine information adapted for education from public sources including{" "}
          <a className="font-bold text-emerald-dark underline" href="https://www.healthhub.sg/medication-devices-and-treatment/medications" target="_blank" rel="noopener noreferrer">
            HealthHub Singapore
          </a>
          . Not medical advice.
        </p>
        <p className="mt-2 font-bold text-ink">
          Built by MohamedR · Version {APP_VERSION} · 2026
        </p>
      </footer>
    </main>
  );
}
