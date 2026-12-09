"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { JOINTS, SEVERITY_LABEL, type Severity } from "@/lib/joints";
import { SYMPTOMS, type Symptom } from "@/lib/symptoms";
import { suggestForSymptom, type Suggestion } from "@/lib/recommend";
import type { Medicine } from "@/lib/types";
import { cn } from "@/lib/utils";

const SEV_STYLE: Record<Severity, string> = {
  self: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  doctor: "bg-amber-50 text-amber-700 ring-amber-200",
  urgent: "bg-red-50 text-red-700 ring-red-200",
};

export function NewBadge({ className }: { className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full bg-brand px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white", className)}>New</span>;
}

export function JointGuide({ meds, onOpen }: { meds: Medicine[]; onOpen: (m: Medicine, from?: Symptom) => void }) {
  const [sel, setSel] = useState<string>("knee");
  const joint = JOINTS.find((j) => j.key === sel) ?? JOINTS[0];

  const related = useMemo(() => {
    const seen = new Set<string>();
    const out: (Suggestion & { symptom: Symptom })[] = [];
    for (const id of joint.symptomIds) {
      const s = SYMPTOMS.find((x) => x.id === id);
      if (!s) continue;
      for (const sug of suggestForSymptom(meds, s, 3)) {
        const nm = sug.med.medicine_name.toLowerCase();
        if (seen.has(nm)) continue;
        seen.add(nm);
        out.push({ ...sug, symptom: s });
      }
    }
    return out.slice(0, 6);
  }, [meds, joint]);

  return (
    <section aria-labelledby="joint-h" className="overflow-hidden rounded-3xl border border-sky-200 bg-gradient-to-br from-white to-brand-soft shadow-soft">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <NewBadge />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Joint pain & injuries</p>
        </div>
        <h3 id="joint-h" className="mt-1 text-2xl font-bold text-ink">
          Where does it hurt?
        </h3>
        <p className="mt-1 max-w-2xl text-slate-600">Pick a joint to see the common types of injury, how they feel, self-care, and when to see a doctor. Related medicines are listed at the end.</p>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {JOINTS.map((j) => (
            <button
              key={j.key}
              type="button"
              onClick={() => setSel(j.key)}
              aria-pressed={sel === j.key}
              className={cn(
                "flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition",
                sel === j.key ? "border-brand bg-brand text-white shadow-lift" : "border-slate-200 bg-white text-ink hover:-translate-y-0.5 hover:border-brand/50"
              )}
            >
              <span className="text-2xl" aria-hidden>
                {j.icon}
              </span>
              <span className="text-sm font-bold leading-tight">{j.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-sky-100 bg-white p-5 sm:p-7" aria-live="polite">
        <h4 className="text-xl font-bold text-ink">
          <span aria-hidden>{joint.icon}</span> {joint.title}
        </h4>
        <p className="mt-1 text-slate-600">{joint.intro}</p>

        <p className="mt-5 text-sm font-bold uppercase tracking-wider text-slate-500">Possible types of injury or condition</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {joint.injuries.map((inj) => (
            <div key={inj.name} className={cn("rounded-2xl border p-4", inj.severity === "urgent" ? "border-red-200 bg-red-50/50" : "border-slate-100 bg-page")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-ink">{inj.name}</p>
                  {inj.aka && <p className="text-xs font-medium text-slate-500">{inj.aka}</p>}
                </div>
                <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ring-1", SEV_STYLE[inj.severity])}>{SEVERITY_LABEL[inj.severity]}</span>
              </div>
              <p className="mt-2 text-sm text-slate-700">{inj.what}</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div>
                  <dt className="inline font-semibold text-ink">How it feels: </dt>
                  <dd className="inline text-slate-600">{inj.signs}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-ink">Common cause: </dt>
                  <dd className="inline text-slate-600">{inj.cause}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-brand-soft p-4">
            <p className="font-bold text-ink">🧊 Self-care for mild injuries</p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
              {joint.selfCare.map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
            <p className="font-bold text-red-900">🚑 Get medical help if</p>
            <ul className="mt-2 space-y-1.5 text-sm text-red-900/90">
              {joint.redFlags.map((x) => (
                <li key={x} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" aria-hidden />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <Card className="mt-5 p-4 shadow-none">
            <p className="font-bold text-ink">💊 Related medicines in UbatGo</p>
            <p className="text-sm text-slate-500">Over-the-counter options first. Tap to learn more; check with a pharmacist before taking.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {related.map((r) => (
                <button
                  key={r.med.id}
                  type="button"
                  onClick={() => onOpen(r.med, r.symptom)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm transition hover:border-brand hover:bg-brand-soft"
                >
                  <span className="block font-semibold text-ink">{r.med.medicine_name}</span>
                  <span className="block text-xs text-slate-500">
                    {r.symptom.label} · {r.med.dosage_form}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        )}
        <p className="mt-4 text-xs text-slate-500">This guide describes common possibilities only and cannot tell which one you have. A doctor or physiotherapist can examine the joint and confirm.</p>
      </div>
    </section>
  );
}
