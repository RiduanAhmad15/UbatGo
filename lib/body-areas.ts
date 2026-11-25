export type BodyArea = { key: string; title: string; emoji: string; tint: string };

/** Main categories, in display order. Symptoms link here via `area` / `alsoIn` in lib/symptoms.ts. */
export const BODY_AREAS: BodyArea[] = [
  { key: "common", title: "Common Symptoms", emoji: "⭐", tint: "bg-orange-soft" },
  { key: "head", title: "Head & Brain", emoji: "🧠", tint: "bg-sky-soft" },
  { key: "ent", title: "Eyes, Ears, Nose & Throat", emoji: "👂", tint: "bg-emerald-soft" },
  { key: "mouth", title: "Mouth & Dental", emoji: "🦷", tint: "bg-orange-soft" },
  { key: "chest", title: "Chest & Lungs", emoji: "🫁", tint: "bg-sky-soft" },
  { key: "heart", title: "Heart & Blood Vessels", emoji: "❤️", tint: "bg-emerald-soft" },
  { key: "stomach", title: "Stomach, Liver & Digestion", emoji: "🍽️", tint: "bg-orange-soft" },
  { key: "kidney", title: "Kidney, Urinary & Bladder", emoji: "💧", tint: "bg-sky-soft" },
  { key: "muscles", title: "Bones, Joints & Muscles", emoji: "🦴", tint: "bg-emerald-soft" },
  { key: "skin", title: "Skin, Hair & Nails", emoji: "🧴", tint: "bg-orange-soft" },
  { key: "hormones", title: "Hormones & Diabetes", emoji: "🩸", tint: "bg-sky-soft" },
  { key: "mind", title: "Mental Health & Sleep", emoji: "🌙", tint: "bg-emerald-soft" },
  { key: "men", title: "Men's Health", emoji: "🧔", tint: "bg-orange-soft" },
  { key: "women", title: "Women's Health", emoji: "👩", tint: "bg-sky-soft" },
  { key: "child", title: "Babies & Children", emoji: "👶", tint: "bg-emerald-soft" },
  { key: "senior", title: "Senior Health", emoji: "👴", tint: "bg-orange-soft" },
  { key: "infection", title: "Infections & Immunity", emoji: "🦠", tint: "bg-sky-soft" },
  { key: "cancer", title: "Cancer", emoji: "🎗️", tint: "bg-emerald-soft" },
];

export const COMMON_MEDICINES: { label: string; query: string; hint: string }[] = [
  { label: "Paracetamol", query: "PARA-ORAL-001", hint: "Pain & fever" },
  { label: "Ibuprofen", query: "IBUP-ORAL-001", hint: "Pain & swelling" },
  { label: "Amoxicillin", query: "AMOX-ORAL-001", hint: "Antibiotic" },
  { label: "Cetirizine", query: "CETI-ORAL-001", hint: "Allergy" },
  { label: "Metformin", query: "METF-ORAL-001", hint: "Diabetes" },
  { label: "Amlodipine", query: "AMLO-ORAL-001", hint: "Blood pressure" },
  { label: "Simvastatin", query: "SIMV-ORAL-001", hint: "Cholesterol" },
  { label: "Omeprazole", query: "OMEP-ORAL-001", hint: "Stomach acid" },
  { label: "Ventolin", query: "SALB-INHAL-001", hint: "Asthma reliever" },
  { label: "Salbutamol", query: "SALB-INHAL-002", hint: "Nebuliser" },
];
