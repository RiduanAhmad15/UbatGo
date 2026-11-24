// Converts data/ubatgo_medicine_reference.txt (pipe-delimited) into public/data/medicines.json
// Usage: node scripts/txt-to-json.mjs
import { readFileSync, writeFileSync } from "node:fs";

const split = (s) => s.split(";").map((x) => x.trim()).filter(Boolean);
const lines = readFileSync("data/ubatgo_medicine_reference.txt", "utf8").trim().split("\n");
const header = lines[0].split(" | ").map((h) => h.trim());
const rows = lines.slice(1).map((line) => {
  const cells = line.split(" | ").map((c) => c.trim());
  if (cells.length !== header.length) throw new Error(`Bad column count in: ${cells[0]}`);
  const r = Object.fromEntries(header.map((h, i) => [h, cells[i]]));
  return {
    id: r.medicine_id,
    medicine_name: r.generic_name,
    alternative_names: split(r.other_names),
    drug_class: r.drug_class,
    prescription_status: r.prescription_status,
    dosage_form: r.dosage_form,
    route: r.route,
    purpose: r.purpose,
    body_area: split(r.body_area),
    body_system: r.body_system,
    conditions_treated: split(r.conditions_treated),
    how_it_works: r.how_it_works,
    plain_language_description: r.patient_friendly_summary,
    common_side_effects: split(r.common_side_effects),
    emergency_warnings: split(r.serious_effects_or_allergy_signs),
    precautions: split(r.cautions),
    key_interactions: split(r.key_interactions),
    pregnancy_breastfeeding_note: r.pregnancy_breastfeeding_note,
    storage_and_use_note: split(r.storage_and_use_note),
    reference_url: r.reference_url === "NOT AVAILABLE" ? null : r.reference_url,
  };
});
writeFileSync("public/data/medicines.json", JSON.stringify(rows));
console.log(`Wrote ${rows.length} medicines`);
