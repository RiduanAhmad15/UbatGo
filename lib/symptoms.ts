/**
 * Symptom / pain index used by search and the "Explore By Body Area" section.
 * `terms` are matched (case-insensitive substring) against each medicine's
 * `conditions_treated` list from data/ubatgo_medicine_reference.txt, so every
 * suggestion comes straight from the medicine table.
 */
export type Symptom = {
  id: string;
  area: string; // key from BODY_AREAS
  label: string;
  description: string;
  synonyms: string[];
  terms: string[];
  preferRoutes?: string[];
  /** Condition text that should not count as a match. */
  exclude?: string[];
  seeDoctor: string[];
  /** Warning-sign symptoms: show urgent advice only, never medicine suggestions. */
  noMeds?: boolean;
  supportLines?: boolean;
};

export const SYMPTOMS: Symptom[] = [
  // ---------- Head & Face ----------
  { id: "headache", area: "head", label: "Headache", description: "A dull, pressing or tight ache across the forehead, temples or back of the head. Often linked to stress, tiredness, skipped meals, dehydration or eye strain.",
    synonyms: ["headache", "head pain", "head ache", "sakit kepala", "pening kepala", "tension headache"], terms: ["headache"],
    seeDoctor: ["Sudden, severe 'worst ever' headache", "Headache with fever and stiff neck, confusion or rash", "Headache after a head injury", "Headaches that keep getting worse or wake you up"] },
  { id: "migraine", area: "head", label: "Migraine", description: "A throbbing, often one-sided head pain that may come with nausea, vomiting or sensitivity to light and noise. Attacks can last hours to days.",
    synonyms: ["migraine", "throbbing headache", "one sided headache"], terms: ["migraine"],
    seeDoctor: ["First-ever migraine-like headache, especially over age 50", "Weakness, numbness or trouble speaking with the headache", "Attacks becoming more frequent"] },
  { id: "toothache", area: "head", label: "Toothache", description: "Aching, throbbing or sharp pain in or around a tooth, often from decay, a cracked tooth or gum problems.",
    synonyms: ["toothache", "tooth pain", "tooth ache", "sakit gigi", "dental pain"], terms: ["toothache", "dental pain"],
    seeDoctor: ["Facial swelling or fever", "Pain lasting more than 1 to 2 days (see a dentist)", "Difficulty swallowing or opening the mouth"] },
  { id: "mouth-ulcer", area: "head", label: "Mouth ulcers", description: "Small, painful sores inside the mouth that sting when eating or drinking. Most heal on their own in 1 to 2 weeks.",
    synonyms: ["mouth ulcer", "mouth ulcers", "ulcer in mouth", "canker sore", "ulser mulut"], terms: ["mouth ulcer"],
    seeDoctor: ["An ulcer lasting more than 2 to 3 weeks", "Many ulcers or ulcers that keep coming back", "Ulcers with fever or weight loss"] },
  { id: "sinus", area: "head", label: "Sinus pain & pressure", description: "Pressure or dull pain around the cheeks, eyes or forehead, often with a blocked nose, after a cold or with allergies.",
    synonyms: ["sinus", "sinus pain", "sinusitis", "sinus pressure", "face pain"], terms: ["sinusitis", "sinus congestion"],
    seeDoctor: ["Symptoms lasting more than 10 days", "High fever or severe facial pain", "Swelling or redness around the eyes"] },
  { id: "dizziness", area: "head", label: "Dizziness & motion sickness", description: "A spinning (vertigo) or unsteady feeling, or nausea when travelling by car, boat or plane.",
    synonyms: ["dizzy", "dizziness", "vertigo", "spinning", "motion sickness", "travel sickness", "pening", "mabuk"], terms: ["vertigo", "motion sickness", "ménière"],
    seeDoctor: ["Sudden dizziness with weakness, numbness, slurred speech or a drooping face (call emergency services)", "Fainting", "Dizziness with chest pain or palpitations", "Hearing loss with dizziness"] },

  // ---------- Eyes, Ears, Nose & Throat ----------
  { id: "sore-throat", area: "ent", label: "Sore throat", description: "A scratchy, painful throat that hurts more when swallowing, often from a cold or flu.",
    synonyms: ["sore throat", "throat pain", "painful throat", "sakit tekak", "radang tekak", "tonsillitis"], terms: ["sore throat"],
    seeDoctor: ["Difficulty breathing or swallowing saliva", "High fever or white patches on the tonsils", "Lasting more than 1 week"] },
  { id: "earache", area: "ent", label: "Earache", description: "Dull, sharp or burning pain in one or both ears, sometimes with fever, discharge or muffled hearing.",
    synonyms: ["earache", "ear pain", "ear ache", "sakit telinga", "ear infection"], terms: ["earache", "ear infection", "otitis"],
    seeDoctor: ["Discharge from the ear", "High fever, or a child who is very unwell", "Swelling or pain behind the ear", "Hearing loss"] },
  { id: "blocked-nose", area: "ent", label: "Blocked or runny nose", description: "A stuffy, blocked or dripping nose, usually from a cold, flu or allergy.",
    synonyms: ["blocked nose", "stuffy nose", "runny nose", "nasal congestion", "selsema", "hidung tersumbat"], terms: ["nasal congestion", "blocked or dry nose", "common cold"],
    seeDoctor: ["Lasting more than 10 days", "Thick discharge with fever and facial pain", "Repeated nosebleeds"] },
  { id: "hay-fever", area: "ent", label: "Sneezing & hay fever", description: "Sneezing, an itchy runny nose and watery eyes triggered by dust, pollen, pets or haze.",
    synonyms: ["sneezing", "hay fever", "allergic rhinitis", "nose allergy", "resdung", "bersin"], terms: ["hay fever", "allergic rhinitis"],
    seeDoctor: ["Wheezing or breathlessness", "Symptoms not controlled by usual treatment"] },
  { id: "itchy-eyes", area: "ent", label: "Itchy, watery eyes", description: "Red, itchy, watery eyes from allergies such as dust, pollen or pets.",
    synonyms: ["itchy eyes", "eye allergy", "watery eyes", "red eyes", "mata gatal", "allergic conjunctivitis"], terms: ["allergic conjunctivitis", "eye redness"], preferRoutes: ["Ophthalmic"],
    seeDoctor: ["Eye pain or blurred vision", "Sensitivity to light", "Thick yellow or green discharge"] },
  { id: "dry-eyes", area: "ent", label: "Dry, tired eyes", description: "Gritty, burning or tired eyes, often from screen use, air-conditioning or ageing.",
    synonyms: ["dry eye", "dry eyes", "tired eyes", "eye strain", "mata kering"], terms: ["dry eye", "eye strain"], preferRoutes: ["Ophthalmic"],
    seeDoctor: ["Eye pain or changes in vision", "Redness that does not settle"] },
  { id: "sticky-eye", area: "ent", label: "Sticky red eye (infection)", description: "A red eye with sticky yellow or green discharge, often stuck shut in the morning. May be a bacterial infection.",
    synonyms: ["sticky eye", "eye infection", "conjunctivitis", "pink eye", "sakit mata"], terms: ["bacterial conjunctivitis"], preferRoutes: ["Ophthalmic"],
    seeDoctor: ["Eye pain, light sensitivity or blurred vision", "Contact lens wearers with a red eye", "Newborn babies with sticky eyes"] },
  { id: "ear-wax", area: "ent", label: "Ear wax build-up", description: "A blocked, full feeling in the ear with muffled hearing caused by hardened wax.",
    synonyms: ["ear wax", "earwax", "blocked ear", "tahi telinga"], terms: ["ear wax"],
    seeDoctor: ["Ear pain, discharge or bleeding", "Sudden hearing loss", "A known perforated eardrum"] },

  // ---------- Chest & Breathing ----------
  { id: "dry-cough", area: "chest", label: "Dry, tickly cough", description: "A cough that brings up no phlegm, often after a cold, or from irritation in the throat.",
    synonyms: ["dry cough", "tickly cough", "batuk kering", "cough"], terms: ["dry cough"],
    seeDoctor: ["Cough lasting more than 3 weeks", "Coughing up blood", "Breathlessness, chest pain or high fever", "Weight loss or night sweats"] },
  { id: "chesty-cough", area: "chest", label: "Chesty cough with phlegm", description: "A cough that brings up mucus (phlegm), often with a chest cold or bronchitis.",
    synonyms: ["chesty cough", "phlegm", "mucus", "batuk berkahak", "kahak", "productive cough", "bronchitis"], terms: ["chesty cough", "bronchitis"],
    seeDoctor: ["Green, rusty or blood-stained phlegm with fever", "Breathlessness or chest pain", "Cough lasting more than 3 weeks"] },
  { id: "wheezing", area: "chest", label: "Wheezing & asthma", description: "A whistling sound when breathing with chest tightness or breathlessness, as seen in asthma or COPD.",
    synonyms: ["wheezing", "wheeze", "asthma", "asma", "lelah", "copd"], terms: ["asthma"],
    seeDoctor: ["Reliever inhaler not helping (call emergency services)", "Too breathless to speak in full sentences", "Lips turning blue or grey", "Needing your reliever more often than usual"] },
  { id: "chest-pain", area: "chest", label: "Chest pain", description: "Pain, pressure, tightness or squeezing in the chest. This can be a sign of a heart attack and needs urgent assessment.",
    synonyms: ["chest pain", "chest tightness", "sakit dada", "heart pain", "angina"], terms: [], noMeds: true,
    seeDoctor: ["Call 995 (Singapore) or 999 (Malaysia) now for chest pain, especially if it spreads to the arm, neck or jaw, or comes with sweating, nausea or breathlessness"] },

  // ---------- Heart & Blood ----------
  { id: "high-bp", area: "heart", label: "High blood pressure", description: "Usually has no symptoms, so it is found by checking. Over time it strains the heart, brain and kidneys. Treatment is prescribed by a doctor.",
    synonyms: ["high blood pressure", "hypertension", "darah tinggi", "bp"], terms: ["high blood pressure"],
    seeDoctor: ["Severe headache, chest pain or vision changes with very high readings", "Regular follow-up to check your readings"] },
  { id: "high-chol", area: "heart", label: "High cholesterol", description: "Too much fat in the blood, usually with no symptoms. It raises the risk of heart attack and stroke. Treatment is prescribed by a doctor.",
    synonyms: ["high cholesterol", "cholesterol", "kolesterol", "lipid"], terms: ["high cholesterol"],
    seeDoctor: ["Regular blood tests and check-ups as advised"] },
  { id: "palpitations", area: "heart", label: "Palpitations", description: "Feeling your heart racing, pounding, fluttering or skipping beats.",
    synonyms: ["palpitations", "heart racing", "fast heartbeat", "irregular heartbeat", "berdebar"], terms: [], noMeds: true,
    seeDoctor: ["With chest pain, fainting or breathlessness (call emergency services)", "Palpitations that keep coming back or last a long time"] },
  { id: "heavy-legs", area: "heart", label: "Heavy legs & varicose veins", description: "Aching, heavy or swollen legs with visible bulging veins, often worse after standing.",
    synonyms: ["varicose veins", "heavy legs", "leg veins", "urat timbul"], terms: ["varicose", "venous insufficiency"],
    seeDoctor: ["One leg suddenly painful, red, warm or swollen (possible clot)", "Skin changes or ulcers on the legs"] },

  // ---------- Stomach & Digestion ----------
  { id: "heartburn", area: "stomach", label: "Heartburn & acid reflux", description: "A burning feeling rising from the stomach into the chest or throat, often after meals or when lying down.",
    synonyms: ["heartburn", "acid reflux", "gastric", "gastrik", "gerd", "pedih ulu hati", "indigestion"], terms: ["heartburn", "acid reflux", "indigestion"],
    seeDoctor: ["Difficulty or pain swallowing", "Vomiting blood or black stools", "Unintended weight loss", "Symptoms lasting more than 2 weeks", "Chest pain that may be the heart"] },
  { id: "bloating", area: "stomach", label: "Bloating & wind", description: "A full, tight or swollen tummy with burping or passing gas.",
    synonyms: ["bloating", "bloated", "wind", "gas", "kembung", "angin", "flatulence"], terms: ["bloating", "wind"],
    seeDoctor: ["Persistent bloating with weight loss or change in bowel habit", "Severe pain or a swollen hard tummy"] },
  { id: "constipation", area: "stomach", label: "Constipation", description: "Passing stools less often than usual, or hard stools that are difficult to pass.",
    synonyms: ["constipation", "constipated", "sembelit", "cannot poop", "hard stool"], terms: ["constipation"],
    seeDoctor: ["Blood in stools", "Severe tummy pain or vomiting", "A lasting change in bowel habit", "Unintended weight loss"] },
  { id: "diarrhoea", area: "stomach", label: "Diarrhoea", description: "Loose, watery stools three or more times a day. The main risk is losing too much water and salts.",
    synonyms: ["diarrhoea", "diarrhea", "cirit-birit", "cirit birit", "loose stools", "food poisoning"], terms: ["dehydration from diarrhoea", "acute diarrhoea", "diarrhoea"],
    seeDoctor: ["Blood or mucus in stools", "High fever", "Signs of dehydration: very little urine, dizziness, drowsiness", "Lasting more than 2 days, or in babies and older adults"] },
  { id: "nausea", area: "stomach", label: "Nausea & vomiting", description: "Feeling sick in the stomach, with or without throwing up.",
    synonyms: ["nausea", "vomiting", "vomit", "muntah", "loya", "feel sick"], terms: ["nausea", "vomiting"], exclude: ["preventing oral"],
    seeDoctor: ["Unable to keep fluids down for more than a day", "Vomiting blood or what looks like coffee grounds", "Severe tummy pain or headache"] },
  { id: "stomach-cramps", area: "stomach", label: "Stomach cramps", description: "Crampy, squeezing tummy pain that comes and goes, as in irritable bowel syndrome or period pain.",
    synonyms: ["stomach cramps", "stomach pain", "tummy pain", "abdominal pain", "sakit perut", "cramps", "ibs"], terms: ["stomach cramps", "abdominal pain", "gut spasms", "irritable bowel"],
    seeDoctor: ["Severe or constant pain, especially lower right side", "Pain with fever, vomiting or a hard tummy", "Pain in pregnancy"] },
  { id: "haemorrhoids", area: "stomach", label: "Piles (haemorrhoids)", description: "Swollen veins around the back passage causing itching, discomfort or bright red blood on the toilet paper.",
    synonyms: ["haemorrhoids", "hemorrhoids", "piles", "buasir"], terms: ["haemorrhoids"],
    seeDoctor: ["Bleeding from the back passage (to rule out other causes)", "Severe pain or a hard lump", "A change in bowel habit"] },

  // ---------- Kidney & Urinary ----------
  { id: "burning-urine", area: "kidney", label: "Burning when passing urine", description: "Stinging or burning when you pee, often with needing to go often. Commonly caused by a bladder infection.",
    synonyms: ["burning urine", "pain when peeing", "painful urination", "uti", "urine infection", "cystitis", "kencing pedih"], terms: ["cystitis", "urinary tract discomfort", "bladder infection"],
    seeDoctor: ["Fever, chills or back or side pain (possible kidney infection)", "Blood in urine", "Pregnancy, men, children or symptoms lasting more than 2 days"] },
  { id: "frequent-urine", area: "kidney", label: "Urgency & passing urine often", description: "Sudden strong urges to pee, going very often or leaking before reaching the toilet (overactive bladder).",
    synonyms: ["frequent urination", "overactive bladder", "urgency", "kerap kencing", "leaking urine"], terms: ["overactive bladder", "urinary frequency", "urge incontinence"],
    seeDoctor: ["Blood in urine", "Pain or burning", "Very thirsty and passing a lot of urine (check for diabetes)"] },
  { id: "weak-flow", area: "kidney", label: "Weak urine flow (men)", description: "A slow stream, difficulty starting or a feeling of not emptying fully, often from an enlarged prostate.",
    synonyms: ["weak flow", "weak urine", "prostate", "enlarged prostate", "bph"], terms: ["benign prostatic hyperplasia"],
    seeDoctor: ["Unable to pass urine at all (urgent)", "Blood in urine", "Pain or fever"] },
  { id: "kidney-stone", area: "kidney", label: "Kidney stone pain", description: "Severe, wave-like pain in the side or back that may spread to the groin.",
    synonyms: ["kidney stone", "kidney stones", "batu karang", "renal colic"], terms: ["kidney stone"],
    seeDoctor: ["Severe pain, fever or vomiting (go to A&E)", "Blood in urine", "Unable to pass urine"] },

  // ---------- Muscles & Joints ----------
  { id: "back-pain", area: "muscles", label: "Back pain", description: "Aching or stiffness in the lower or upper back, often from posture, lifting or strain.",
    synonyms: ["back pain", "backache", "sakit belakang", "sakit pinggang", "lower back pain"], terms: ["back pain"],
    seeDoctor: ["Numbness around the groin or loss of bladder or bowel control (urgent)", "Weakness in the legs", "Back pain with fever or weight loss", "Pain after a fall or injury"] },
  { id: "sprain", area: "muscles", label: "Sprains & strains", description: "Pain, swelling or bruising after twisting a joint or overstretching a muscle, such as an ankle or wrist.",
    synonyms: ["sprain", "strain", "twisted ankle", "terseliuh", "pulled muscle", "sports injury"], terms: ["sprain", "strain"],
    seeDoctor: ["Unable to put weight on the limb", "Obvious deformity or severe swelling", "Numbness or a cold, pale limb"] },
  { id: "joint-pain", area: "muscles", label: "Joint pain & arthritis", description: "Aching, stiff or swollen joints such as knees, hips or hands, often worse with use or in the morning.",
    synonyms: ["joint pain", "arthritis", "knee pain", "sakit sendi", "osteoarthritis", "lutut"], terms: ["joint pain", "osteoarthritis", "arthritis"],
    seeDoctor: ["A hot, red, very swollen joint (possible infection)", "Joint pain with fever or rash", "Morning stiffness lasting more than an hour"] },
  { id: "gout", area: "muscles", label: "Gout flare", description: "Sudden, very painful, hot and swollen joint, often the big toe, caused by uric acid crystals.",
    synonyms: ["gout", "gout attack", "uric acid", "asid urik", "big toe pain"], terms: ["acute gout", "gout attack", "gout"],
    seeDoctor: ["First-ever attack (to confirm the cause)", "Fever with a hot swollen joint", "Frequent attacks"] },
  { id: "muscle-spasm", area: "muscles", label: "Muscle spasm & stiffness", description: "Tight, cramping or stiff muscles in the neck, back or limbs.",
    synonyms: ["muscle spasm", "muscle cramp", "stiff neck", "stiffness", "kejang otot", "muscle tight"], terms: ["muscle spasm", "spasticity", "muscle stiffness", "muscle pain"],
    seeDoctor: ["Severe weakness", "Muscle pain with dark urine or fever", "Stiff neck with fever and headache (urgent)"] },

  // ---------- Skin ----------
  { id: "itch", area: "skin", label: "Itchy skin & hives", description: "Itchy skin or raised, red, itchy welts (hives) that come and go, often from an allergy.",
    synonyms: ["itchy", "itch", "itchy skin", "hives", "gatal", "urticaria", "rash"], terms: ["hives", "itching", "itchy skin"],
    seeDoctor: ["Swelling of lips, tongue or face, or difficulty breathing (call emergency services)", "Rash with fever or blistering", "Itch lasting more than 2 weeks"] },
  { id: "eczema", area: "skin", label: "Eczema & dry skin", description: "Dry, itchy, red or cracked patches of skin that flare up from time to time.",
    synonyms: ["eczema", "ekzema", "dry skin", "dermatitis", "kulit kering"], terms: ["eczema", "dry skin", "dermatitis"],
    seeDoctor: ["Weeping, crusting or painful skin (possible infection)", "Eczema not improving with treatment", "Widespread eczema in babies"] },
  { id: "fungal", area: "skin", label: "Fungal skin infection", description: "An itchy, red, scaly ring-shaped rash, or cracked skin between the toes (athlete's foot) or in the groin.",
    synonyms: ["fungal", "fungus", "ringworm", "kurap", "panau", "athlete's foot", "jock itch", "kaki atlet"], terms: ["athlete's foot", "ringworm", "jock itch", "pityriasis versicolor"], preferRoutes: ["Topical"],
    seeDoctor: ["Not improving after 2 weeks of treatment", "Spreading widely or on the scalp or nails", "People with diabetes or weak immunity"] },
  { id: "acne", area: "skin", label: "Acne & pimples", description: "Spots, blackheads, whiteheads or tender bumps on the face, chest or back.",
    synonyms: ["acne", "pimples", "jerawat", "spots", "breakout"], terms: ["acne"], preferRoutes: ["Topical"],
    seeDoctor: ["Painful deep lumps or scarring", "Acne affecting your mood", "No improvement after 2 to 3 months"] },
  { id: "insect-bite", area: "skin", label: "Insect bites", description: "Itchy, red bumps from mosquito or other insect bites.",
    synonyms: ["insect bite", "mosquito bite", "bug bite", "gigitan nyamuk", "sting"], terms: ["insect bites", "mosquito"],
    seeDoctor: ["Swelling of face or difficulty breathing (call emergency services)", "Spreading redness, warmth or pus", "Fever after a mosquito bite (dengue risk)"] },
  { id: "cold-sore", area: "skin", label: "Cold sores", description: "Tingling, then small painful blisters on or around the lips caused by the herpes simplex virus.",
    synonyms: ["cold sore", "cold sores", "fever blister", "lip blister", "herpes"], terms: ["cold sores"], preferRoutes: ["Topical"],
    seeDoctor: ["Sores near the eye", "Very large or frequent sores", "Weak immune system"] },
  { id: "sunburn", area: "skin", label: "Sunburn", description: "Red, hot, sore skin after too much sun.",
    synonyms: ["sunburn", "sunburnt", "terbakar matahari"], terms: ["sunburn"],
    seeDoctor: ["Blistering over a large area", "Fever, chills, headache or confusion (heat illness)"] },
  { id: "dandruff", area: "skin", label: "Dandruff & flaky scalp", description: "White or yellow flakes and an itchy scalp.",
    synonyms: ["dandruff", "flaky scalp", "kelemumur", "itchy scalp"], terms: ["dandruff", "seborrhoeic dermatitis"],
    seeDoctor: ["Red, scaly patches spreading beyond the scalp", "Hair loss with scaling"] },
  { id: "scabies-lice", area: "skin", label: "Scabies & head lice", description: "Intense itching, worse at night (scabies), or itchy scalp with lice or eggs in the hair.",
    synonyms: ["scabies", "lice", "head lice", "kutu", "kudis"], terms: ["scabies", "head lice"],
    seeDoctor: ["Infants, pregnancy or crusted skin", "Itch not settling 4 weeks after treatment"] },

  // ---------- Mental Health & Sleep ----------
  { id: "sleep", area: "mind", label: "Difficulty sleeping", description: "Trouble falling asleep, staying asleep or waking too early, leaving you tired the next day.",
    synonyms: ["insomnia", "cannot sleep", "can't sleep", "sleep problem", "susah tidur", "sleepless", "difficulty sleeping"], terms: ["insomnia", "sleeplessness"],
    seeDoctor: ["Lasting more than a few weeks", "Loud snoring with pauses in breathing", "Low mood or anxiety affecting sleep"] },
  { id: "anxiety", area: "mind", label: "Worry & anxiety", description: "Feeling worried, tense or on edge much of the time, sometimes with a racing heart or panic attacks. Treatment is guided by a doctor.",
    synonyms: ["anxiety", "anxious", "worry", "panic", "panic attack", "cemas", "stress"], terms: ["anxiety", "panic disorder"], supportLines: true,
    seeDoctor: ["Anxiety affecting daily life, work or sleep", "Panic attacks", "Using alcohol or drugs to cope"] },
  { id: "low-mood", area: "mind", label: "Low mood & depression", description: "Feeling sad, empty or hopeless, losing interest in things, or low energy for two weeks or more. Treatment is guided by a doctor.",
    synonyms: ["depression", "depressed", "low mood", "sad", "murung", "kemurungan"], terms: ["depression"], supportLines: true,
    seeDoctor: ["Thoughts of harming yourself: call SOS 1767 (Singapore) or Befrienders KL 03-7627 2929 (Malaysia), or emergency services", "Low mood lasting more than 2 weeks"] },

  // ---------- Fever & General ----------
  { id: "fever", area: "general", label: "Fever", description: "A raised body temperature, often with chills and aches, usually from an infection.",
    synonyms: ["fever", "demam", "high temperature", "panas badan", "temperature"], terms: ["fever"], exclude: ["hay fever", "mediterranean"],
    seeDoctor: ["Fever in a baby under 3 months", "Fever lasting more than 3 days (dengue is common locally)", "Fever with rash, bleeding gums, severe headache, stiff neck or confusion", "Difficulty breathing"] },
  { id: "body-aches", area: "general", label: "Body aches", description: "General aches and soreness in the muscles, often with a cold, flu or after exercise.",
    synonyms: ["body aches", "body ache", "aches", "sakit badan", "lenguh", "muscle ache"], terms: ["body aches", "muscle pain", "muscle and joint pain"],
    seeDoctor: ["Aches with high fever lasting more than 3 days", "Severe muscle pain with dark urine"] },
  { id: "cold-flu", area: "general", label: "Cold & flu", description: "Runny nose, sore throat, cough, mild fever and tiredness from a viral infection.",
    synonyms: ["cold", "flu", "influenza", "selsema", "common cold", "cold and flu"], terms: ["cold and flu", "common cold", "cold symptoms", "influenza"],
    seeDoctor: ["Breathlessness or chest pain", "High fever lasting more than 3 days", "Older adults, pregnancy or long-term illness"] },
  { id: "allergy", area: "general", label: "Allergies", description: "Sneezing, itchy eyes, rashes or hives triggered by things like dust, pollen, food or pets.",
    synonyms: ["allergy", "allergies", "alahan", "allergic"], terms: ["allerg", "hives"],
    seeDoctor: ["Swelling of face, lips or tongue, or difficulty breathing (call emergency services)"] },
  { id: "dehydration", area: "general", label: "Dehydration", description: "Thirst, dry mouth, dark urine and tiredness from losing too much fluid, for example with diarrhoea, vomiting or heat.",
    synonyms: ["dehydration", "dehydrated", "kekurangan air"], terms: ["dehydration"],
    seeDoctor: ["Very little urine, drowsiness or confusion", "Babies, older adults or anyone unable to keep fluids down"] },
  { id: "tiredness", area: "general", label: "Tiredness", description: "Feeling tired or low on energy most of the time. It has many possible causes, so it is best checked by a doctor.",
    synonyms: ["tired", "tiredness", "fatigue", "penat", "letih", "no energy"], terms: [], noMeds: true,
    seeDoctor: ["Tiredness lasting more than a few weeks", "With weight loss, fever, breathlessness or low mood"] },
];

/** Warning signs that should never be answered with a medicine suggestion. */
export const EMERGENCY_PATTERNS: { re: RegExp; kind: "emergency" | "selfharm" }[] = [
  { re: /chest pain|sakit dada|heart attack/, kind: "emergency" },
  { re: /can'?t breathe|cannot breathe|difficulty breathing|trouble breathing|sesak nafas/, kind: "emergency" },
  { re: /stroke|face drooping|slurred speech|unconscious|fainted|seizure|fitting|overdose|poison|vomiting blood|severe bleeding/, kind: "emergency" },
  { re: /suicid|kill myself|self.?harm|end my life|bunuh diri/, kind: "selfharm" },
];
