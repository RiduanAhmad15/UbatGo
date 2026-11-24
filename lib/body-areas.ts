export type BodyArea = { key: string; title: string; emoji: string; tint: string; concerns: string[] };

export const BODY_AREAS: BodyArea[] = [
  { key: "head", title: "Head & Face", emoji: "🙂", tint: "bg-orange-soft", concerns: ["Headache", "Migraine", "Dizziness", "Facial pain", "Toothache", "Mouth ulcers"] },
  { key: "ent", title: "Eyes, Ears, Nose & Throat", emoji: "👂", tint: "bg-sky-soft", concerns: ["Red or itchy eyes", "Dry eyes", "Earache", "Blocked or runny nose", "Sneezing", "Sore throat"] },
  { key: "chest", title: "Chest & Breathing", emoji: "🫁", tint: "bg-emerald-soft", concerns: ["Cough", "Wheezing", "Shortness of breath", "Chest tightness", "Phlegm"] },
  { key: "heart", title: "Heart & Blood", emoji: "❤️", tint: "bg-orange-soft", concerns: ["High blood pressure", "Palpitations", "High cholesterol", "Easy bruising", "Leg swelling"] },
  { key: "stomach", title: "Stomach & Digestion", emoji: "🍽️", tint: "bg-sky-soft", concerns: ["Bloating", "Heartburn", "Constipation", "Diarrhoea", "Nausea"] },
  { key: "kidney", title: "Kidney & Urinary", emoji: "💧", tint: "bg-emerald-soft", concerns: ["Burning when passing urine", "Passing urine often", "Urgency", "Weak urine flow", "Blood in urine"] },
  { key: "muscles", title: "Muscles & Joints", emoji: "💪", tint: "bg-orange-soft", concerns: ["Back pain", "Joint pain", "Sprains", "Muscle cramps", "Stiffness", "Gout flare"] },
  { key: "skin", title: "Skin", emoji: "🧴", tint: "bg-sky-soft", concerns: ["Itching", "Rash", "Dry skin", "Acne", "Fungal infection", "Insect bites"] },
  { key: "mind", title: "Mental Health & Sleep", emoji: "🌙", tint: "bg-emerald-soft", concerns: ["Low mood", "Worry or anxiety", "Difficulty sleeping", "Stress", "Poor concentration"] },
  { key: "general", title: "Fever & General Symptoms", emoji: "🌡️", tint: "bg-orange-soft", concerns: ["Fever", "Tiredness", "Body aches", "Chills", "Loss of appetite"] },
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
