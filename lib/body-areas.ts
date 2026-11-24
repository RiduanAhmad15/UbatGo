export type BodyArea = { key: string; title: string; emoji: string; tint: string };

export const BODY_AREAS: BodyArea[] = [
  { key: "head", title: "Head & Face", emoji: "🙂", tint: "bg-orange-soft" },
  { key: "ent", title: "Eyes, Ears, Nose & Throat", emoji: "👂", tint: "bg-sky-soft" },
  { key: "chest", title: "Chest & Breathing", emoji: "🫁", tint: "bg-emerald-soft" },
  { key: "heart", title: "Heart & Blood", emoji: "❤️", tint: "bg-orange-soft" },
  { key: "stomach", title: "Stomach & Digestion", emoji: "🍽️", tint: "bg-sky-soft" },
  { key: "kidney", title: "Kidney & Urinary", emoji: "💧", tint: "bg-emerald-soft" },
  { key: "muscles", title: "Muscles & Joints", emoji: "💪", tint: "bg-orange-soft" },
  { key: "skin", title: "Skin", emoji: "🧴", tint: "bg-sky-soft" },
  { key: "mind", title: "Mental Wellness & Sleep", emoji: "🌙", tint: "bg-emerald-soft" },
  { key: "general", title: "Fever & General Symptoms", emoji: "🌡️", tint: "bg-orange-soft" },
  { key: "men", title: "Men's Health", emoji: "🧔", tint: "bg-sky-soft" },
  { key: "women", title: "Women's Health", emoji: "👩", tint: "bg-emerald-soft" },
  { key: "child", title: "Babies & Children", emoji: "👶", tint: "bg-orange-soft" },
  { key: "serious", title: "Serious & Rare Conditions", emoji: "🚨", tint: "bg-sky-soft" },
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
