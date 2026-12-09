/**
 * Health result checker (v1.1.0).
 * Reference ranges follow those commonly used by Singapore health authorities
 * (MOH clinical practice guidelines, HPB Asian BMI cut-offs) and local labs.
 * Every lab prints its own reference range: that range takes priority.
 * Educational only, not a diagnosis.
 */

export type AgeRange = "u18" | "18-29" | "30-39" | "40-49" | "50-59" | "60-69" | "70+";
export type Gender = "male" | "female" | "na";
export type Profile = { age: AgeRange; gender: Gender };

export const AGE_RANGES: { id: AgeRange; label: string }[] = [
  { id: "u18", label: "Below 18" },
  { id: "18-29", label: "18 – 29" },
  { id: "30-39", label: "30 – 39" },
  { id: "40-49", label: "40 – 49" },
  { id: "50-59", label: "50 – 59" },
  { id: "60-69", label: "60 – 69" },
  { id: "70+", label: "70 and above" },
];

export const GENDERS: { id: Gender; label: string }[] = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
  { id: "na", label: "Did not wish to indicate" },
];

/** good = within range, watch = borderline, concern = see a doctor, urgent = see a doctor promptly, unit = number looks wrong, info = no verdict */
export type Status = "good" | "watch" | "concern" | "urgent" | "unit" | "info";

export type Verdict = { status: Status; label: string; meaning: string; range: string; tip?: string };

export type Unit = { id: string; label: string; /** multiply the typed value by this to get the base unit */ factor: number };

export type TestDef = {
  key: string;
  title: string;
  group: string;
  about: string;
  units: Unit[];
  /** Possible values in the base unit (first unit). Outside this the number is probably mistyped or in another unit. */
  plausible: [number, number];
  step?: string;
  evaluate: (v: number, p: Profile) => Verdict;
};

export type Result = {
  key: string;
  title: string;
  about: string;
  shown: string;
  verdict: Verdict;
};

const older = (p: Profile) => p.age === "60-69" || p.age === "70+";
const fmt = (n: number, d = 1) => (Number.isInteger(n) ? String(n) : n.toFixed(d));

const MMOL: Unit = { id: "mmol", label: "mmol/L", factor: 1 };

export const TESTS: TestDef[] = [
  // ---------- Blood sugar ----------
  {
    key: "glucose-fasting",
    title: "Glucose (fasting)",
    group: "glucose",
    about: "The amount of sugar in your blood after not eating for 8 hours or more. It shows how well your body controls sugar.",
    units: [MMOL, { id: "mgdl", label: "mg/dL", factor: 1 / 18 }],
    plausible: [1, 45],
    evaluate: (v) => {
      const range = "Normal fasting: 3.9 – 6.0 mmol/L";
      if (v < 3.0) return { status: "urgent", label: "Very low", range, meaning: "Your blood sugar is very low (hypoglycaemia). This can cause shaking, sweating, confusion or fainting.", tip: "If you feel unwell, take something sugary now and seek medical help." };
      if (v < 3.9) return { status: "concern", label: "Low", range, meaning: "Your blood sugar is below normal. This can happen with skipped meals, heavy exercise or some diabetes medicines.", tip: "Mention this to your doctor, especially if you take diabetes medicine." };
      if (v <= 6.0) return { status: "good", label: "Normal", range, meaning: "Your fasting blood sugar is in the healthy range." };
      if (v < 7.0) return { status: "watch", label: "Prediabetes range", range, meaning: "Higher than normal but not yet diabetes (impaired fasting glucose). Many people at this stage can bring it back to normal.", tip: "Cut down sugary drinks and refined carbs, be active 150 minutes a week, and ask your doctor about a repeat test." };
      if (v >= 20) return { status: "urgent", label: "Very high", range, meaning: "Your blood sugar is very high. This needs medical attention soon, especially with thirst, frequent urination, vomiting or drowsiness.", tip: "See a doctor today." };
      return { status: "concern", label: "Diabetes range", range, meaning: "A fasting reading of 7.0 mmol/L or more suggests diabetes. A doctor usually confirms it with a repeat test or HbA1c.", tip: "Please see your doctor or polyclinic for confirmation and advice." };
    },
  },
  {
    key: "glucose-random",
    title: "Glucose (random / after meal)",
    group: "glucose",
    about: "Blood sugar taken at any time of day, without fasting. It is naturally higher after eating.",
    units: [MMOL, { id: "mgdl", label: "mg/dL", factor: 1 / 18 }],
    plausible: [1, 45],
    evaluate: (v) => {
      const range = "Normal random: below 7.8 mmol/L";
      if (v < 3.0) return { status: "urgent", label: "Very low", range, meaning: "Your blood sugar is very low (hypoglycaemia), which can cause shaking, sweating, confusion or fainting.", tip: "If you feel unwell, take something sugary now and seek medical help." };
      if (v < 3.9) return { status: "concern", label: "Low", range, meaning: "Your blood sugar is below normal.", tip: "Mention this to your doctor, especially if you take diabetes medicine." };
      if (v < 7.8) return { status: "good", label: "Normal", range, meaning: "Your blood sugar is in the expected range." };
      if (v < 11.1) return { status: "watch", label: "Borderline high", range, meaning: "Higher than expected. A fasting test or HbA1c gives a clearer picture.", tip: "Ask your doctor about a fasting glucose or HbA1c test." };
      if (v >= 20) return { status: "urgent", label: "Very high", range, meaning: "Your blood sugar is very high. This needs medical attention soon.", tip: "See a doctor today." };
      return { status: "concern", label: "Diabetes range", range, meaning: "A random reading of 11.1 mmol/L or more, especially with thirst or frequent urination, suggests diabetes.", tip: "Please see your doctor to confirm." };
    },
  },

  // ---------- Cholesterol ----------
  {
    key: "tc",
    title: "Total cholesterol",
    group: "lipids",
    about: "All the cholesterol (a fatty substance) in your blood, both the 'good' and the 'bad' kinds.",
    units: [MMOL, { id: "mgdl", label: "mg/dL", factor: 1 / 38.67 }],
    plausible: [1, 20],
    evaluate: (v) => {
      const range = "Desirable: below 5.2 mmol/L";
      if (v < 5.2) return { status: "good", label: "Desirable", range, meaning: "Your total cholesterol is in the desirable range." };
      if (v < 6.2) return { status: "watch", label: "Borderline high", range, meaning: "Slightly above the desirable level. What matters most is your LDL ('bad') cholesterol and your overall heart risk.", tip: "Eat less saturated and fried food, more fibre, and stay active." };
      return { status: "concern", label: "High", range, meaning: "High total cholesterol raises the risk of heart attack and stroke over time.", tip: "Discuss with your doctor, who may check your full heart-risk score." };
    },
  },
  {
    key: "ldl",
    title: "LDL cholesterol ('bad')",
    group: "lipids",
    about: "The 'bad' cholesterol that can build up in the walls of your blood vessels and narrow them.",
    units: [MMOL, { id: "mgdl", label: "mg/dL", factor: 1 / 38.67 }],
    plausible: [0.2, 15],
    evaluate: (v) => {
      const range = "Optimal: below 2.6 mmol/L · Desirable for low-risk adults: below 3.4";
      if (v < 2.6) return { status: "good", label: "Optimal", range, meaning: "Your LDL is at an optimal level." };
      if (v < 3.4) return { status: "good", label: "Near optimal", range, meaning: "Fine for most low-risk people. If you have diabetes or heart disease, your doctor may set a lower target." };
      if (v < 4.1) return { status: "watch", label: "Borderline high", range, meaning: "A little high. Over years this can add to the build-up in blood vessels.", tip: "Cut down on saturated fat (fatty meat, coconut milk, fried food) and add more oats, beans and vegetables." };
      if (v < 4.9) return { status: "concern", label: "High", range, meaning: "High LDL increases the risk of heart attack and stroke.", tip: "Please discuss with your doctor; lifestyle changes and sometimes medicine help." };
      return { status: "concern", label: "Very high", range, meaning: "Very high LDL. Sometimes this runs in families (familial hypercholesterolaemia).", tip: "See your doctor; medicine is often needed at this level." };
    },
  },
  {
    key: "hdl",
    title: "HDL cholesterol ('good')",
    group: "lipids",
    about: "The 'good' cholesterol that helps carry extra cholesterol away from your blood vessels. Higher is better.",
    units: [MMOL, { id: "mgdl", label: "mg/dL", factor: 1 / 38.67 }],
    plausible: [0.1, 5],
    evaluate: (v) => {
      const range = "Low: below 1.0 mmol/L · Protective: 1.6 and above";
      if (v < 1.0) return { status: "concern", label: "Low", range, meaning: "Low HDL gives less protection for your heart.", tip: "Regular exercise, stopping smoking and losing excess weight can raise HDL." };
      if (v < 1.6) return { status: "good", label: "Acceptable", range, meaning: "Your HDL is in the acceptable range." };
      return { status: "good", label: "High (protective)", range, meaning: "A high HDL is generally good for your heart." };
    },
  },
  {
    key: "tg",
    title: "Triglycerides",
    group: "lipids",
    about: "A type of fat in the blood that rises with sugary food, refined carbs, alcohol and extra weight.",
    units: [MMOL, { id: "mgdl", label: "mg/dL", factor: 1 / 88.57 }],
    plausible: [0.1, 50],
    evaluate: (v) => {
      const range = "Normal (fasting): below 1.7 mmol/L";
      if (v < 1.7) return { status: "good", label: "Normal", range, meaning: "Your triglycerides are in the normal range." };
      if (v < 2.3) return { status: "watch", label: "Borderline high", range, meaning: "Slightly high. A non-fasting sample can read higher.", tip: "Cut down sweet drinks, white rice and noodles portions, and alcohol." };
      if (v < 4.5) return { status: "concern", label: "High", range, meaning: "High triglycerides add to heart risk and often go with weight gain or high blood sugar.", tip: "Discuss with your doctor." };
      if (v >= 10) return { status: "urgent", label: "Very high", range, meaning: "Extremely high triglycerides can inflame the pancreas (pancreatitis).", tip: "See a doctor soon; seek urgent care if you have severe tummy pain." };
      return { status: "concern", label: "Very high", range, meaning: "Very high triglycerides need medical review.", tip: "See your doctor." };
    },
  },

  // ---------- Salts (electrolytes) ----------
  {
    key: "sodium",
    title: "Sodium",
    group: "salts",
    about: "A blood salt that keeps the right balance of water in your body and helps nerves and muscles work.",
    units: [MMOL, { id: "meq", label: "mEq/L", factor: 1 }],
    plausible: [100, 190],
    evaluate: (v) => {
      const range = "Normal: 135 – 145 mmol/L";
      if (v < 120) return { status: "urgent", label: "Very low", range, meaning: "Very low sodium can cause confusion, fits or drowsiness.", tip: "See a doctor promptly." };
      if (v < 130) return { status: "concern", label: "Low", range, meaning: "Low sodium (hyponatraemia). It can come from some water pills, drinking a lot of water, vomiting or diarrhoea, or hormone problems.", tip: "See your doctor; do not take salt tablets on your own." };
      if (v < 135) return { status: "watch", label: "Slightly low", range, meaning: "A little below normal. Often mild, but your doctor may want to repeat it, especially if you take water pills.", tip: "Mention it at your next visit." };
      if (v <= 145) return { status: "good", label: "Normal", range, meaning: "Your sodium level is normal." };
      if (v <= 150) return { status: "watch", label: "Slightly high", range, meaning: "A little above normal, often from not drinking enough water.", tip: "Drink enough fluids and recheck if your doctor advises." };
      if (v > 160) return { status: "urgent", label: "Very high", range, meaning: "Very high sodium is usually from serious dehydration.", tip: "See a doctor promptly." };
      return { status: "concern", label: "High", range, meaning: "High sodium (hypernatraemia), usually from dehydration.", tip: "See your doctor." };
    },
  },
  {
    key: "potassium",
    title: "Potassium",
    group: "salts",
    about: "A blood salt that keeps your heartbeat and muscles working properly. Too high or too low can affect the heart rhythm.",
    units: [MMOL, { id: "meq", label: "mEq/L", factor: 1 }],
    plausible: [1, 10],
    evaluate: (v) => {
      const range = "Normal: 3.5 – 5.1 mmol/L";
      if (v < 2.5) return { status: "urgent", label: "Very low", range, meaning: "Very low potassium can cause weakness and an irregular heartbeat.", tip: "See a doctor promptly." };
      if (v < 3.5) return { status: "concern", label: "Low", range, meaning: "Low potassium. Common causes include water pills, vomiting or diarrhoea.", tip: "See your doctor; do not start supplements without advice." };
      if (v <= 5.1) return { status: "good", label: "Normal", range, meaning: "Your potassium level is normal." };
      if (v <= 6.0) return { status: "watch", label: "Slightly high", range, meaning: "A little high. Sometimes this is a false reading if the blood sample was shaken or delayed; it can also come from kidney problems or some blood pressure medicines.", tip: "Your doctor will usually repeat the test." };
      return { status: "urgent", label: "Very high", range, meaning: "Very high potassium can affect the heart rhythm.", tip: "Contact your doctor today or seek urgent care." };
    },
  },

  // ---------- Kidney ----------
  {
    key: "urea",
    title: "Urea",
    group: "kidney",
    about: "A waste product from breaking down protein, cleared by your kidneys. It also rises when you are dehydrated.",
    units: [MMOL, { id: "bun", label: "mg/dL (BUN)", factor: 1 / 2.8 }],
    plausible: [0.5, 70],
    evaluate: (v, p) => {
      const hi = older(p) ? 8.5 : 7.8;
      const range = `Normal: 2.5 – ${hi} mmol/L`;
      if (v < 2.5) return { status: "watch", label: "Low", range, meaning: "Slightly low urea is usually not a concern. It can be seen with a low-protein diet, pregnancy or drinking lots of water." };
      if (v <= hi) return { status: "good", label: "Normal", range, meaning: "Your urea level is normal." };
      if (v <= 12) return { status: "watch", label: "Slightly high", range, meaning: "Often from not drinking enough, a high-protein diet or some medicines. It can also be an early sign of reduced kidney function.", tip: "Drink enough water; your doctor will look at it with your creatinine." };
      if (v > 25) return { status: "urgent", label: "Very high", range, meaning: "Very high urea suggests the kidneys are struggling.", tip: "See a doctor promptly." };
      return { status: "concern", label: "High", range, meaning: "High urea can mean dehydration or reduced kidney function.", tip: "See your doctor, who will check it together with creatinine and eGFR." };
    },
  },
  {
    key: "creatinine",
    title: "Creatinine",
    group: "kidney",
    about: "A waste product from your muscles, cleared by the kidneys. It is the main blood test for how well your kidneys filter.",
    units: [{ id: "umol", label: "µmol/L", factor: 1 }, { id: "mgdl", label: "mg/dL", factor: 88.4 }],
    plausible: [15, 2500],
    step: "1",
    evaluate: (v, p) => {
      const [lo, hi] = p.gender === "male" ? [65, 125] : p.gender === "female" ? [45, 90] : [45, 110];
      const who = p.gender === "male" ? "men" : p.gender === "female" ? "women" : "adults (men are usually higher)";
      const range = `Normal for ${who}: ${lo} – ${hi} µmol/L`;
      if (v < lo) return { status: "good", label: "Low", range, meaning: "Low creatinine usually just reflects smaller muscle mass and is rarely a concern." + (older(p) ? " This is common in older adults." : "") };
      if (v <= hi) return { status: "good", label: "Normal", range, meaning: "Your creatinine is in the normal range." + (older(p) ? " In older adults kidneys can be weaker even with a normal creatinine; your eGFR gives a better picture." : "") };
      if (v <= hi * 1.5) return { status: "watch", label: "Slightly high", range, meaning: "A little high. Dehydration, heavy exercise, a big meat meal or some medicines can raise it; it can also be early kidney strain.", tip: "Look at the eGFR on your report and ask your doctor about a repeat test." };
      if (v > 350) return { status: "urgent", label: "Very high", range, meaning: "Very high creatinine suggests significantly reduced kidney function.", tip: "See a doctor promptly." };
      return { status: "concern", label: "High", range, meaning: "High creatinine can mean reduced kidney function.", tip: "See your doctor; diabetes and high blood pressure are common causes in Singapore and are worth controlling well." };
    },
  },

  // ---------- Blood count ----------
  {
    key: "hb",
    title: "Haemoglobin",
    group: "blood",
    about: "The protein in red blood cells that carries oxygen around your body. Low haemoglobin is called anaemia.",
    units: [{ id: "gdl", label: "g/dL", factor: 1 }, { id: "gl", label: "g/L", factor: 0.1 }],
    plausible: [3, 25],
    evaluate: (v, p) => {
      const [lo, hi] = p.gender === "male" ? [13.0, 17.0] : p.gender === "female" ? [12.0, 15.5] : [12.0, 17.0];
      const who = p.gender === "male" ? "men" : p.gender === "female" ? "women" : "adults (men are usually higher)";
      const range = `Normal for ${who}: ${fmt(lo)} – ${fmt(hi)} g/dL`;
      if (v < 7) return { status: "urgent", label: "Very low", range, meaning: "Severe anaemia. It can cause breathlessness, dizziness and chest pain.", tip: "See a doctor promptly." };
      if (v < lo - 2) return { status: "concern", label: "Low (anaemia)", range, meaning: "Your haemoglobin is clearly low. Common causes are low iron, heavy periods or slow bleeding from the gut.", tip: "See your doctor to find the cause before taking iron." };
      if (v < lo) return { status: "watch", label: "Slightly low", range, meaning: "Mild anaemia. It may make you feel tired or breathless." + (p.gender === "female" ? " Heavy periods and low iron are common causes in women." : ""), tip: "Eat iron-rich food (lean meat, fish, green leafy vegetables, beans) and ask your doctor about an iron test." };
      if (v <= hi) return { status: "good", label: "Normal", range, meaning: "Your haemoglobin is normal." };
      if (v <= hi + 2) return { status: "watch", label: "Slightly high", range, meaning: "A little high. Smoking, dehydration or living at altitude can raise it.", tip: "Mention it to your doctor." };
      return { status: "concern", label: "High", range, meaning: "High haemoglobin makes the blood thicker and needs checking.", tip: "See your doctor." };
    },
  },
  {
    key: "wbc",
    title: "White cell count",
    group: "blood",
    about: "The number of white blood cells, your body's infection fighters.",
    units: [{ id: "e9", label: "× 10⁹/L", factor: 1 }, { id: "ul", label: "cells/µL (per mm³)", factor: 0.001 }],
    plausible: [0.2, 150],
    evaluate: (v) => {
      const range = "Normal: 4.0 – 11.0 × 10⁹/L";
      if (v < 2.0) return { status: "concern", label: "Low", range, meaning: "A clearly low white cell count makes infections more likely.", tip: "See your doctor, and seek urgent care if you have a fever." };
      if (v < 4.0) return { status: "watch", label: "Slightly low", range, meaning: "A little low. Viral infections (including dengue) and some medicines can lower it for a while. Some healthy people naturally run low.", tip: "Your doctor may repeat the test." };
      if (v <= 11.0) return { status: "good", label: "Normal", range, meaning: "Your white cell count is normal." };
      if (v > 50) return { status: "urgent", label: "Very high", range, meaning: "A very high white cell count needs urgent review.", tip: "See a doctor promptly." };
      if (v > 20) return { status: "concern", label: "High", range, meaning: "A high white cell count usually means your body is fighting an infection or inflammation.", tip: "See your doctor." };
      return { status: "watch", label: "Slightly high", range, meaning: "A little high. Common with infection, stress, smoking or steroid medicines.", tip: "Mention it to your doctor, especially if you have a fever." };
    },
  },
  {
    key: "plt",
    title: "Platelet count",
    group: "blood",
    about: "Platelets are tiny blood cells that help your blood clot and stop bleeding.",
    units: [{ id: "e9", label: "× 10⁹/L", factor: 1 }, { id: "ul", label: "cells/µL (per mm³)", factor: 0.001 }],
    plausible: [3, 2000],
    step: "1",
    evaluate: (v) => {
      const range = "Normal: 150 – 450 × 10⁹/L";
      if (v < 20) return { status: "urgent", label: "Very low", range, meaning: "Very low platelets carry a risk of serious bleeding.", tip: "See a doctor promptly, especially with bleeding gums, nosebleeds or dark stools." };
      if (v < 100) return { status: "concern", label: "Low", range, meaning: "Low platelets. In Singapore, dengue fever is a common cause of a falling platelet count.", tip: "See your doctor; avoid ibuprofen and aspirin unless your doctor says otherwise." };
      if (v < 150) return { status: "watch", label: "Slightly low", range, meaning: "A little low. Viral infections, some medicines and alcohol can lower it.", tip: "Your doctor may repeat the test." };
      if (v <= 450) return { status: "good", label: "Normal", range, meaning: "Your platelet count is normal." };
      if (v > 1000) return { status: "concern", label: "Very high", range, meaning: "A very high platelet count needs medical review.", tip: "See your doctor." };
      return { status: "watch", label: "High", range, meaning: "A little high. Often temporary after infection, inflammation or low iron.", tip: "Mention it to your doctor." };
    },
  },
];

/** BMI with Singapore (HPB) Asian cut-offs. */
export function evaluateBmi(bmi: number, p: Profile): Verdict {
  const range = "Healthy for Singapore adults: 18.5 – 22.9 kg/m²";
  if (p.age === "u18")
    return { status: "info", label: "Use a growth chart", range: "Under 18: BMI-for-age percentile", meaning: "For children and teens, BMI is judged against growth charts for age and sex, not adult cut-offs.", tip: "Your doctor, school health service or HealthHub can check this." };
  const extra = older(p) ? " In older adults, keeping muscle strength matters as much as the number." : "";
  if (bmi < 18.5) return { status: "watch", label: "Underweight", range, meaning: "Below the healthy range. It may mean not enough nutrition, and can weaken bones and immunity." + extra, tip: "Eat regular balanced meals with enough protein; see a doctor if you are losing weight without trying." };
  if (bmi < 23) return { status: "good", label: "Healthy range", range, meaning: "Your BMI is in the healthy range for Asian adults." + extra };
  if (bmi < 27.5) return { status: "watch", label: "Moderate risk (overweight)", range, meaning: "Singapore uses lower cut-offs than the West because Asians tend to get diabetes and heart disease at a lower BMI. You are in the moderate-risk range." + extra, tip: "Losing even 5% of your weight helps blood sugar, cholesterol and blood pressure." };
  return { status: "concern", label: "High risk (obese)", range, meaning: "Your BMI is in the high-risk range for diabetes, high blood pressure and heart disease." + extra, tip: "Talk to your doctor or polyclinic about a weight plan; regular health screening is recommended." };
}

export type CheckOutcome = { ok: true; base: number } | { ok: false; message: string };

/** Convert to the base unit and check the number is plausible; if not, explain the unit to check. */
export function convertAndCheck(t: TestDef, raw: number, unitId: string): CheckOutcome {
  const unit = t.units.find((u) => u.id === unitId) ?? t.units[0];
  const base = raw * unit.factor;
  const [min, max] = t.plausible;
  if (raw > 0 && base >= min && base <= max) return { ok: true, base };
  const other = t.units.find((u) => u.id !== unit.id && raw * u.factor >= min && raw * u.factor <= max);
  const all = t.units.map((u) => u.label).join(" or ");
  if (other)
    return {
      ok: false,
      message: `${raw} ${unit.label} is outside what is possible for ${t.title}. It looks like your report may use ${other.label}. Please check the unit printed next to the number and switch the unit, then check again.`,
    };
  return {
    ok: false,
    message: `${raw} ${unit.label} doesn't look right for ${t.title}. Please check you typed the number correctly and check the unit of measurement on your report (usually ${all}).`,
  };
}

export function checkBmiInputs(weight?: number, height?: number, bmi?: number): { ok: true; bmi: number; shown: string } | { ok: false; message: string } | null {
  if (bmi !== undefined) {
    if (bmi >= 10 && bmi <= 80) return { ok: true, bmi, shown: `${fmt(bmi)} kg/m²` };
    return { ok: false, message: `A BMI of ${bmi} doesn't look right. Adult BMI is usually between 15 and 50 kg/m². Please check the number.` };
  }
  if (weight === undefined && height === undefined) return null;
  if (weight === undefined || height === undefined) return { ok: false, message: "To work out your BMI, please fill in both weight and height (or type your BMI directly)." };
  let h = height;
  let w = weight;
  const notes: string[] = [];
  if (h > 0 && h < 3) {
    h = h * 100;
    notes.push("height looks like metres");
  }
  if (h < 90 || h > 230) return { ok: false, message: `A height of ${height} doesn't look right. Please enter height in centimetres (cm), for example 165.` };
  if (w < 25 || w > 300) return { ok: false, message: `A weight of ${weight} doesn't look right. Please enter weight in kilograms (kg), for example 68. (1 kg = 2.2 lb)` };
  const b = w / (h / 100) ** 2;
  return { ok: true, bmi: b, shown: `${b.toFixed(1)} kg/m² (${fmt(w)} kg, ${fmt(h, 0)} cm${notes.length ? ", " + notes.join(", ") + " so converted to cm" : ""})` };
}
