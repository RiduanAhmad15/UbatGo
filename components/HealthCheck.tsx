"use client";

import { useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AGE_RANGES,
  GENDERS,
  TESTS,
  checkBmiInputs,
  convertAndCheck,
  evaluateBmi,
  type AgeRange,
  type Gender,
  type Result,
  type Status,
  type TestDef,
} from "@/lib/health";

const GROUPS: { key: string; title: string; icon: string; hint: string }[] = [
  { key: "glucose", title: "Blood sugar", icon: "🩸", hint: "Fill in whichever reading you have." },
  { key: "lipids", title: "Cholesterol", icon: "🫀", hint: "From a lipid panel. Fill in only what you have." },
  { key: "salts", title: "Blood salts", icon: "🧂", hint: "Often listed as electrolytes." },
  { key: "kidney", title: "Kidney", icon: "🫘", hint: "Often listed under renal panel." },
  { key: "blood", title: "Full blood count", icon: "🔬", hint: "Often listed as FBC or CBC." },
];

export const STATUS_STYLE: Record<Status, { chip: string; bar: string; icon: string; word: string }> = {
  good: { chip: "bg-emerald-50 text-emerald-700 ring-emerald-200", bar: "bg-emerald-500", icon: "✓", word: "Looks OK" },
  watch: { chip: "bg-amber-50 text-amber-700 ring-amber-200", bar: "bg-amber-400", icon: "!", word: "Keep an eye on it" },
  concern: { chip: "bg-orange-50 text-orange-700 ring-orange-200", bar: "bg-orange-500", icon: "!", word: "Discuss with a doctor" },
  urgent: { chip: "bg-red-50 text-red-700 ring-red-200", bar: "bg-red-500", icon: "!!", word: "See a doctor promptly" },
  unit: { chip: "bg-slate-100 text-slate-700 ring-slate-200", bar: "bg-slate-400", icon: "?", word: "Check the unit" },
  info: { chip: "bg-brand-soft text-brand-dark ring-brand-200", bar: "bg-brand", icon: "i", word: "For information" },
};

const num = (s: string | undefined) => {
  if (s === undefined) return undefined;
  const t = s.replace(",", ".").trim();
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
        active ? "border-brand bg-brand text-white shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:border-brand/50 hover:bg-brand-soft"
      )}
    >
      {children}
    </button>
  );
}

function Field({
  t,
  value,
  unit,
  onValue,
  onUnit,
}: {
  t: TestDef;
  value: string;
  unit: string;
  onValue: (v: string) => void;
  onUnit: (u: string) => void;
}) {
  const id = `f-${t.key}`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {t.title}
      </label>
      <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15">
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onValue(e.target.value)}
          placeholder="—"
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base text-ink outline-none placeholder:text-slate-300"
        />
        {t.units.length > 1 ? (
          <select
            aria-label={`${t.title} unit`}
            value={unit}
            onChange={(e) => onUnit(e.target.value)}
            className="border-l border-slate-200 bg-slate-50 px-2 text-sm font-medium text-slate-600 outline-none"
          >
            {t.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        ) : (
          <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-600">{t.units[0].label}</span>
        )}
      </div>
    </div>
  );
}

export function HealthCheck() {
  const [age, setAge] = useState<AgeRange | null>(null);
  const [gender, setGender] = useState<Gender | null>(null);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [units, setUnits] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Result[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const outRef = useRef<HTMLDivElement>(null);

  const setVal = (k: string, v: string) => setVals((s) => ({ ...s, [k]: v }));
  const unitOf = (t: TestDef) => units[t.key] ?? t.units[0].id;
  const byGroup = useMemo(() => GROUPS.map((g) => ({ ...g, tests: TESTS.filter((t) => t.group === g.key) })), []);

  const run = () => {
    if (!age || !gender) {
      setError("Please select your age range and gender first, so the right reference ranges are used.");
      setResults(null);
      return;
    }
    const profile = { age, gender };
    const out: Result[] = [];

    // BMI
    const w = num(vals.weight);
    const h = num(vals.height);
    const b = num(vals.bmi);
    if ([w, h, b].some((x) => x !== undefined && Number.isNaN(x))) {
      out.push({ key: "bmi", title: "BMI (Body Mass Index)", about: bmiAbout, shown: "—", verdict: { status: "unit", label: "Check the number", range: "", meaning: "Please type numbers only for weight, height or BMI." } });
    } else {
      const bmi = checkBmiInputs(w, h, b);
      if (bmi && bmi.ok) out.push({ key: "bmi", title: "BMI (Body Mass Index)", about: bmiAbout, shown: bmi.shown, verdict: evaluateBmi(bmi.bmi, profile) });
      else if (bmi && !bmi.ok) out.push({ key: "bmi", title: "BMI (Body Mass Index)", about: bmiAbout, shown: "—", verdict: { status: "unit", label: "Check the number", range: "Weight in kg, height in cm", meaning: bmi.message } });
    }

    for (const t of TESTS) {
      const raw = num(vals[t.key]);
      if (raw === undefined) continue; // left blank: no output
      const u = t.units.find((x) => x.id === unitOf(t)) ?? t.units[0];
      if (Number.isNaN(raw)) {
        out.push({ key: t.key, title: t.title, about: t.about, shown: vals[t.key], verdict: { status: "unit", label: "Check the number", range: "", meaning: "Please type a number only, for example 5.4." } });
        continue;
      }
      const c = convertAndCheck(t, raw, u.id);
      const shown = `${raw} ${u.label}`;
      if (!c.ok) {
        out.push({ key: t.key, title: t.title, about: t.about, shown, verdict: { status: "unit", label: "Check unit of measurement", range: `Usually reported in ${t.units.map((x) => x.label).join(" or ")}`, meaning: c.message } });
        continue;
      }
      const conv = u.factor !== 1 ? ` (≈ ${round(c.base)} ${t.units[0].label})` : "";
      out.push({ key: t.key, title: t.title, about: t.about, shown: shown + conv, verdict: t.evaluate(c.base, profile) });
    }

    if (out.length === 0) {
      setError("Please fill in at least one result. Fields you leave blank are skipped.");
      setResults(null);
      return;
    }
    setError(null);
    setResults(out);
    requestAnimationFrame(() => outRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const clear = () => {
    setVals({});
    setUnits({});
    setResults(null);
    setError(null);
  };

  const counts = results?.reduce<Record<string, number>>((a, r) => ((a[r.verdict.status] = (a[r.verdict.status] ?? 0) + 1), a), {});

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Step 1 · About you</p>
          <h3 className="text-xl font-bold text-ink">Reference ranges depend on age and gender</h3>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-600">Age range</p>
            <div className="flex flex-wrap gap-2">
              {AGE_RANGES.map((a) => (
                <Chip key={a.id} active={age === a.id} onClick={() => setAge(a.id)}>
                  {a.label}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-600">Gender</p>
            <div className="flex flex-wrap gap-2">
              {GENDERS.map((g) => (
                <Chip key={g.id} active={gender === g.id} onClick={() => setGender(g.id)}>
                  {g.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>
        {age === "u18" && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Children and teens have different normal ranges. Results below use adult ranges as a rough guide only; please ask your child&apos;s doctor to explain the report.
          </p>
        )}
      </Card>

      <Card className="p-5 sm:p-7">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Step 2 · Your results</p>
          <h3 className="text-xl font-bold text-ink">Fill in only the numbers you have</h3>
          <p className="text-sm text-slate-500">Blank fields are skipped. Check the unit next to each number on your report and match it here.</p>
        </div>

        <div className="mt-6 grid gap-5">
          {/* BMI */}
          <fieldset className="min-w-0 rounded-2xl border border-slate-100 bg-page p-4 sm:p-5">
            <legend className="sr-only">BMI</legend>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <p className="font-bold text-ink">
                <span aria-hidden>⚖️</span> BMI
              </p>
              <p className="text-xs text-slate-500">Weight + height, or type your BMI</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { k: "weight", label: "Weight", unit: "kg" },
                { k: "height", label: "Height", unit: "cm" },
                { k: "bmi", label: "or BMI directly", unit: "kg/m²" },
              ].map((f) => (
                <div key={f.k} className="flex flex-col gap-1.5">
                  <label htmlFor={`f-${f.k}`} className="text-sm font-semibold text-ink">
                    {f.label}
                  </label>
                  <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-white focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15">
                    <input
                      id={`f-${f.k}`}
                      inputMode="decimal"
                      value={vals[f.k] ?? ""}
                      onChange={(e) => setVal(f.k, e.target.value)}
                      placeholder="—"
                      className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base text-ink outline-none placeholder:text-slate-300"
                    />
                    <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-600">{f.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          {byGroup.map((g) => (
            <fieldset key={g.key} className="min-w-0 rounded-2xl border border-slate-100 bg-page p-4 sm:p-5">
              <legend className="sr-only">{g.title}</legend>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p className="font-bold text-ink">
                  <span aria-hidden>{g.icon}</span> {g.title}
                </p>
                <p className="text-xs text-slate-500">{g.hint}</p>
              </div>
              <div className={cn("grid gap-4", g.tests.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2")}>
                {g.tests.map((t) => (
                  <Field key={t.key} t={t} value={vals[t.key] ?? ""} unit={unitOf(t)} onValue={(v) => setVal(t.key, v)} onUnit={(u) => setUnits((s) => ({ ...s, [t.key]: u }))} />
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button size="lg" onClick={run}>
            Check my results
          </Button>
          <Button size="lg" variant="outline" onClick={clear}>
            Clear numbers
          </Button>
          <p className="text-xs text-slate-500 sm:ml-auto sm:max-w-xs sm:text-right">🔒 Your numbers stay on this device. Nothing is sent or saved.</p>
        </div>
      </Card>

      <div ref={outRef} className="scroll-mt-24">
        {results && (
          <div className="flex flex-col gap-4" aria-live="polite">
            <Card className="p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Your summary</p>
              <h3 className="mt-1 text-xl font-bold text-ink">
                {results.length} result{results.length > 1 ? "s" : ""} explained
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["good", "watch", "concern", "urgent", "unit", "info"] as Status[])
                  .filter((s) => counts?.[s])
                  .map((s) => (
                    <span key={s} className={cn("rounded-full px-3 py-1 text-sm font-semibold ring-1", STATUS_STYLE[s].chip)}>
                      {counts?.[s]} · {STATUS_STYLE[s].word}
                    </span>
                  ))}
              </div>
              {counts?.urgent ? (
                <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
                  One or more results may need prompt attention. Please contact your doctor today. If you feel very unwell, call 995 (Singapore) or go to the nearest Emergency Department.
                </p>
              ) : null}
            </Card>

            {results.map((r) => {
              const st = STATUS_STYLE[r.verdict.status];
              return (
                <Card key={r.key} className="relative overflow-hidden p-5 pl-6 sm:p-6 sm:pl-7">
                  <span className={cn("absolute inset-y-0 left-0 w-1.5", st.bar)} aria-hidden />
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h4 className="text-lg font-bold text-ink">{r.title}</h4>
                      <p className="text-sm text-slate-500">{r.about}</p>
                    </div>
                    <span className={cn("inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-1 text-sm font-bold ring-1", st.chip)}>
                      <span aria-hidden>{st.icon}</span>
                      {r.verdict.label}
                    </span>
                  </div>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-xl bg-page px-4 py-3">
                      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your result</dt>
                      <dd className="mt-0.5 font-semibold text-ink">{r.shown}</dd>
                    </div>
                    {r.verdict.range && (
                      <div className="rounded-xl bg-page px-4 py-3">
                        <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Typical range (Singapore)</dt>
                        <dd className="mt-0.5 font-semibold text-ink">{r.verdict.range}</dd>
                      </div>
                    )}
                  </dl>
                  <p className="mt-4 leading-relaxed text-slate-700">{r.verdict.meaning}</p>
                  {r.verdict.tip && (
                    <p className="mt-3 rounded-xl bg-brand-soft px-4 py-3 text-sm text-ink">
                      <span className="font-semibold">What you can do: </span>
                      {r.verdict.tip}
                    </p>
                  )}
                </Card>
              );
            })}

            <p className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600">
              Ranges are general guides based on those commonly used by Singapore health authorities (MOH, HPB) and local laboratories. Your lab&apos;s own
              reference range, printed on your report, takes priority. One result on its own is not a diagnosis; your doctor reads it together with your
              symptoms, history and other tests.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const bmiAbout = "A quick measure of body weight for your height. Singapore uses Asian cut-offs, which are lower than Western ones.";
const round = (n: number) => (n >= 100 ? Math.round(n).toString() : n.toFixed(1));
