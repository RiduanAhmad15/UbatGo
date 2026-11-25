import type { Medicine } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STATUS: Record<string, { label: string; variant: "default" | "sky" | "orange" | "slate" }> = {
  OTC: { label: "Over the counter", variant: "default" },
  "Prescription-only": { label: "Prescription only", variant: "sky" },
  Controlled: { label: "Controlled medicine", variant: "orange" },
  Supplement: { label: "Supplement", variant: "slate" },
};

function Section({ icon, title, children, tone = "default" }: { icon: string; title: string; children: React.ReactNode; tone?: "default" | "warn" | "danger" }) {
  const toneClass =
    tone === "danger" ? "border-red-200 bg-red-50" : tone === "warn" ? "border-orange-brand/30 bg-orange-soft" : "border-slate-100 bg-page";
  return (
    <section className={`rounded-2xl border p-4 sm:p-5 ${toneClass}`}>
      <h4 className="mb-2 flex items-center gap-2 text-base font-extrabold text-ink sm:text-lg">
        <span aria-hidden>{icon}</span>
        {title}
      </h4>
      <div className="text-[15px] leading-relaxed text-slate-700 sm:text-base">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((it) => (
        <li key={it} className="flex gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-brand" aria-hidden />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

/** Only allow plain https links from the data file (blocks javascript: and other schemes). */
function safeUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function MedicineCard({ med }: { med: Medicine }) {
  const refUrl = safeUrl(med.reference_url);
  const status = STATUS[med.prescription_status] ?? { label: med.prescription_status, variant: "slate" as const };
  return (
    <Card className="overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-emerald-brand via-sky-brand to-orange-brand" />
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={status.variant}>{status.label}</Badge>
          <Badge variant="slate">
            {med.dosage_form} · {med.route}
          </Badge>
          <Badge variant="sky">{med.drug_class}</Badge>
        </div>
        <CardTitle className="text-3xl sm:text-4xl">{med.medicine_name}</CardTitle>
        {med.alternative_names.length > 0 && (
          <p className="text-slate-600">
            <span className="font-bold text-ink">Also known as: </span>
            {med.alternative_names.join(", ")}
          </p>
        )}
        <div className="flex items-start gap-3 rounded-2xl bg-emerald-soft p-4 text-ink">
          <span className="text-2xl" aria-hidden>
            👴
          </span>
          <p className="text-base font-semibold leading-relaxed sm:text-lg">{med.plain_language_description}</p>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <Section icon="🎯" title="What Is It Used For?">
          <p className="mb-2">{med.purpose}</p>
          <List items={med.conditions_treated} />
        </Section>
        <Section icon="🧭" title="Body System">
          <p className="font-bold capitalize text-ink">{med.body_system}</p>
          <p className="mt-1">Body areas: {med.body_area.join(", ")}</p>
        </Section>
        <Section icon="⚙️" title="How It Works">
          <p>{med.how_it_works}</p>
        </Section>
        <Section icon="🙂" title="Common Side Effects">
          <List items={med.common_side_effects} />
        </Section>
        <Section icon="⚠️" title="Important Precautions" tone="warn">
          <List items={med.precautions} />
        </Section>
        <Section icon="🔄" title="Medicines & Things That May Interact">
          <List items={med.key_interactions} />
        </Section>
        <Section icon="🤰" title="Pregnancy & Breastfeeding">
          <p>{med.pregnancy_breastfeeding_note}</p>
        </Section>
        <Section icon="📦" title="Storage & Use">
          <List items={med.storage_and_use_note} />
        </Section>
        <div className="md:col-span-2">
          <Section icon="🚑" title="Seek Immediate Medical Help If" tone="danger">
            <List items={med.emergency_warnings} />
          </Section>
        </div>
        <div className="flex flex-col gap-2 text-sm text-slate-500 md:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <p>General information only. Always follow your prescription label and ask your doctor or pharmacist.</p>
          {refUrl && (
            <a href={refUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 font-bold text-emerald-dark underline underline-offset-4">
              Read more on HealthHub ↗
            </a>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
