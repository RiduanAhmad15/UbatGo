import type { Medicine } from "@/lib/types";
import type { Symptom } from "@/lib/symptoms";
import type { Suggestion } from "@/lib/recommend";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const STATUS: Record<string, { label: string; variant: "default" | "sky" | "orange" | "slate" }> = {
  OTC: { label: "Over the counter", variant: "default" },
  "Prescription-only": { label: "Doctor's prescription", variant: "sky" },
  Controlled: { label: "Controlled medicine", variant: "orange" },
  Supplement: { label: "Supplement", variant: "slate" },
};

export function EmergencyBanner({ kind }: { kind: "emergency" | "selfharm" }) {
  return (
    <div role="alert" className="rounded-3xl border-2 border-red-300 bg-red-50 p-5 text-red-900 shadow-soft">
      {kind === "selfharm" ? (
        <>
          <p className="text-lg font-black">💛 You don&apos;t have to go through this alone.</p>
          <p className="mt-2">
            If you are thinking about harming yourself, please reach out now: <strong>SOS 1767</strong> (Singapore, 24 hours) or{" "}
            <strong>Befrienders KL 03-7627 2929</strong> (Malaysia). If you are in immediate danger, call <strong>995</strong> (Singapore) or{" "}
            <strong>999</strong> (Malaysia).
          </p>
        </>
      ) : (
        <>
          <p className="text-lg font-black">🚑 This could be an emergency.</p>
          <p className="mt-2">
            Call <strong>995</strong> (Singapore) or <strong>999</strong> (Malaysia), or go to the nearest Emergency Department now. Do not wait to
            look up medicines.
          </p>
        </>
      )}
    </div>
  );
}

type Props = {
  symptom: Symptom;
  suggestions: Suggestion[];
  onOpen: (med: Medicine) => void;
  compact?: boolean;
};

export function SymptomPanel({ symptom, suggestions, onOpen, compact }: Props) {
  return (
    <Card className={compact ? "p-5" : "p-6"}>
      <div className="flex items-start gap-3">
        <span className="text-3xl" aria-hidden>
          👴
        </span>
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-orange-brand">Symptom guide</p>
          <h3 className="text-2xl font-black text-ink">{symptom.label}</h3>
          <p className="mt-1 text-slate-700">{symptom.description}</p>
        </div>
      </div>

      {symptom.noMeds ? (
        <div className="mt-4">
          {symptom.urgent ? (
            <EmergencyBanner kind="emergency" />
          ) : (
            <div className="rounded-3xl border-2 border-sky-brand/40 bg-sky-soft p-5 text-ink">
              <p className="text-lg font-black">🩺 Best checked by a doctor</p>
              <p className="mt-1 text-slate-700">
                UbatGo doesn&apos;t suggest medicines for this. Treatment depends on the cause, so please see a doctor, clinic or pharmacist.
              </p>
            </div>
          )}
          {symptom.supportLines && (
            <p className="mt-4 rounded-2xl bg-sky-soft p-4 text-slate-700">
              💬 Talking helps. For emotional support: <strong>SOS 1767</strong> (Singapore) or <strong>Befrienders KL 03-7627 2929</strong> (Malaysia).
            </p>
          )}
        </div>
      ) : (
        <div className="mt-5">
          <h4 className="font-extrabold text-ink">
            {suggestions.length > 0 ? `Top ${suggestions.length} medicine${suggestions.length > 1 ? "s" : ""} in UbatGo linked to this` : "No matching medicines in UbatGo yet"}
          </h4>
          <p className="text-sm text-slate-500">Over-the-counter options are listed first. Tap one to learn more.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suggestions.map((s, i) => {
              const st = STATUS[s.med.prescription_status] ?? { label: s.med.prescription_status, variant: "slate" as const };
              return (
                <button
                  key={s.med.id}
                  type="button"
                  onClick={() => onOpen(s.med)}
                  className="flex flex-col items-start gap-2 rounded-2xl border-2 border-slate-100 bg-page p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-brand hover:shadow-soft"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-brand text-sm font-black text-white">{i + 1}</span>
                  <span className="text-lg font-extrabold leading-tight text-ink">{s.med.medicine_name}</span>
                  {s.med.alternative_names.length > 0 && <span className="text-sm text-slate-500">e.g. {s.med.alternative_names.slice(0, 2).join(", ")}</span>}
                  <span className="flex flex-wrap gap-1.5">
                    <Badge variant={st.variant}>{st.label}</Badge>
                    <Badge variant="slate">{s.med.dosage_form}</Badge>
                  </span>
                  <span className="text-sm text-slate-600">Used for: {s.matchedCondition}</span>
                </button>
              );
            })}
          </div>
          {symptom.supportLines && (
            <p className="mt-4 rounded-2xl bg-sky-soft p-4 text-slate-700">
              💬 Talking helps. For emotional support: <strong>SOS 1767</strong> (Singapore) or <strong>Befrienders KL 03-7627 2929</strong> (Malaysia).
            </p>
          )}
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-orange-brand/30 bg-orange-soft p-4">
        <p className="font-extrabold text-ink">⚠️ See a doctor if you have:</p>
        <ul className="mt-2 space-y-1 text-slate-700">
          {symptom.seeDoctor.map((x) => (
            <li key={x} className="flex gap-2">
              <span aria-hidden>•</span>
              <span>{x}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-4 text-sm text-slate-500">
        These suggestions come from the UbatGo medicine list and are for learning only. They are not a diagnosis or a recommendation for you. Symptoms
        can have many causes, so please check with a doctor or pharmacist before taking any medicine, especially if you are pregnant, a child, an older
        adult or on other medicines.
      </p>
    </Card>
  );
}
