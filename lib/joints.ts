/**
 * NEW in v1.1.0 – Joint pain & injury guide.
 * Possible injury types per joint, in plain language. Educational only.
 * `symptomIds` link to lib/symptoms.ts so related medicines come from the UbatGo medicine table.
 */

export type Severity = "self" | "doctor" | "urgent";

export type Injury = {
  name: string;
  aka?: string;
  what: string;
  signs: string;
  cause: string;
  severity: Severity;
};

export type Joint = {
  key: string;
  title: string;
  icon: string;
  intro: string;
  injuries: Injury[];
  selfCare: string[];
  redFlags: string[];
  symptomIds: string[];
};

export const SEVERITY_LABEL: Record<Severity, string> = {
  self: "Often self-care",
  doctor: "See a doctor / physio",
  urgent: "Urgent care",
};

const RICE = "First 48–72 hours: rest it, ice for 15–20 minutes every 2–3 hours (wrap the ice in a cloth), a firm bandage for swelling, and keep it raised.";

export const JOINTS: Joint[] = [
  {
    key: "knee",
    title: "Knee",
    icon: "🦵",
    intro: "The knee takes your full body weight and twists during sport, so it is one of the most commonly injured joints.",
    injuries: [
      { name: "Ligament sprain or tear", aka: "ACL / MCL injury", what: "The strong bands holding the knee bones together are stretched or torn.", signs: "A 'pop' at the time, quick swelling, the knee feels wobbly or gives way.", cause: "Sudden twisting, landing badly, or a blow to the side of the knee (football, basketball, badminton).", severity: "doctor" },
      { name: "Meniscus tear", aka: "Torn cartilage", what: "A tear in the rubbery C-shaped cushion between the thigh and shin bones.", signs: "Pain on the inner or outer side, swelling over a day, catching or locking, hard to fully straighten.", cause: "Twisting while the foot is planted; in older adults it can tear with squatting.", severity: "doctor" },
      { name: "Runner's knee", aka: "Patellofemoral pain", what: "Irritation where the kneecap glides over the thigh bone.", signs: "Dull ache around or behind the kneecap, worse on stairs, squatting or after sitting long.", cause: "Overuse, sudden increase in running, weak thigh and hip muscles.", severity: "self" },
      { name: "Jumper's knee", aka: "Patellar tendinopathy", what: "Overload of the tendon just below the kneecap.", signs: "Pain just below the kneecap when jumping, running or climbing stairs.", cause: "Repeated jumping and landing.", severity: "self" },
      { name: "Knee osteoarthritis", aka: "Wear and tear", what: "Gradual thinning of the smooth cartilage lining the joint. Very common after 50.", signs: "Stiffness in the morning or after rest, ache with walking, creaking, sometimes swelling.", cause: "Age, extra body weight, old injuries, family history.", severity: "doctor" },
      { name: "Knee bursitis", aka: "Housemaid's knee", what: "Swelling of a small fluid sac in front of the kneecap.", signs: "Soft swelling on the front of the knee, tender to kneel on.", cause: "Long periods of kneeling (cleaning, tiling, prayer on hard floors).", severity: "self" },
    ],
    selfCare: [RICE, "Avoid deep squats and stairs while it is sore.", "Gentle thigh-strengthening exercises once pain settles help protect the knee.", "Keeping to a healthy weight reduces knee load a lot."],
    redFlags: ["Cannot put weight on the leg or the knee looks out of shape", "Knee locks and cannot straighten", "Hot, red, swollen knee with fever (possible joint infection)", "Calf pain and swelling after injury or a long flight"],
    symptomIds: ["sprain", "joint-pain"],
  },
  {
    key: "elbow",
    title: "Elbow",
    icon: "💪",
    intro: "Most elbow pain comes from overuse of the forearm muscles that attach at the elbow, rather than the joint itself.",
    injuries: [
      { name: "Tennis elbow", aka: "Lateral epicondylitis", what: "Overload of the tendons on the outer side of the elbow.", signs: "Pain on the outside of the elbow when gripping, lifting a kettle or using a mouse.", cause: "Repeated gripping and wrist movements: computer work, tools, racquet sports.", severity: "self" },
      { name: "Golfer's elbow", aka: "Medial epicondylitis", what: "Overload of the tendons on the inner side of the elbow.", signs: "Pain on the inside of the elbow, sometimes weak grip.", cause: "Repeated gripping, throwing, golf or lifting.", severity: "self" },
      { name: "Elbow bursitis", aka: "Student's elbow", what: "Swelling of the fluid sac at the tip of the elbow.", signs: "A soft, golf-ball-like swelling at the back of the elbow.", cause: "Leaning on the elbow a lot, or a knock. If red and hot, it may be infected.", severity: "self" },
      { name: "Ulnar nerve irritation", aka: "Cubital tunnel / 'funny bone'", what: "Pressure on the nerve running behind the inner elbow.", signs: "Tingling or numbness in the ring and little fingers, worse with the elbow bent.", cause: "Keeping the elbow bent for long (phone use, sleeping with arms bent).", severity: "doctor" },
      { name: "Dislocation or fracture", what: "The bones are knocked out of place or broken.", signs: "Severe pain, obvious deformity, cannot move the elbow.", cause: "A fall on an outstretched hand, sports or road accident.", severity: "urgent" },
    ],
    selfCare: ["Rest from the activity that triggers the pain, not from all movement.", "Ice for 15 minutes after activity can ease pain.", "Check your grip, keyboard and mouse set-up; a forearm strap may help tennis elbow.", "Most tendon pain improves over weeks with gradual strengthening."],
    redFlags: ["Elbow looks out of shape or cannot move after a fall", "Hot, red, swollen elbow with fever", "Numbness or weakness in the hand that keeps getting worse"],
    symptomIds: ["sprain", "muscle-spasm", "joint-pain"],
  },
  {
    key: "ankle",
    title: "Ankle & Heel",
    icon: "🦶",
    intro: "A rolled ankle is one of the most common injuries of all. Most heal well with early care and gradual movement.",
    injuries: [
      { name: "Ankle sprain", aka: "Rolled or twisted ankle", what: "The ligaments on the outer side of the ankle are overstretched or torn.", signs: "Pain and swelling on the outer ankle, bruising, hard to walk normally.", cause: "Rolling the foot inward on uneven ground, a kerb or stairs, or landing on someone's foot.", severity: "self" },
      { name: "Ankle fracture", aka: "Broken ankle", what: "A break in one of the ankle bones.", signs: "Severe pain, cannot take 4 steps, tender right on the bony bumps, the ankle looks out of shape.", cause: "A bad twist, fall or impact.", severity: "urgent" },
      { name: "Achilles tendinopathy", what: "Overload of the thick tendon at the back of the heel.", signs: "Stiffness and pain at the back of the heel, worst first thing in the morning.", cause: "Sudden increase in running or jumping, tight calves, some antibiotics (quinolones).", severity: "self" },
      { name: "Achilles tendon rupture", what: "The heel tendon tears completely.", signs: "A sudden 'kick' or snap at the back of the ankle, cannot push off or stand on tiptoe.", cause: "Explosive movements such as badminton, futsal or sprinting, often in people aged 30–50.", severity: "urgent" },
      { name: "Plantar fasciitis", aka: "Heel pain", what: "Irritation of the thick band under the sole of the foot.", signs: "Sharp heel pain with the first steps in the morning or after resting.", cause: "Long hours standing, unsupportive footwear, extra weight, tight calves.", severity: "self" },
      { name: "Gout attack", what: "Uric acid crystals cause sudden inflammation in a joint.", signs: "Very painful, hot, red, swollen joint, often the big toe or ankle, starting overnight.", cause: "High uric acid; triggered by alcohol, organ meats, seafood, sweet drinks or dehydration.", severity: "doctor" },
    ],
    selfCare: [RICE, "Start gentle ankle circles and walking as soon as pain allows; early movement speeds recovery.", "Supportive shoes; avoid going barefoot on hard floors with heel pain.", "Calf stretches help both Achilles and heel pain."],
    redFlags: ["Cannot take 4 steps or press on the ankle bones without severe pain", "A snap at the back of the heel and cannot stand on tiptoe", "Hot, red, swollen joint with fever", "Foot turns cold, pale or numb"],
    symptomIds: ["sprain", "gout", "joint-pain"],
  },
  {
    key: "spine",
    title: "Spine (neck & back)",
    icon: "🧍",
    intro: "Most back and neck pain is from muscles and joints and gets better within weeks. Staying gently active helps more than bed rest.",
    injuries: [
      { name: "Back strain", aka: "Pulled back / mechanical back pain", what: "Strain of the muscles and ligaments of the lower back.", signs: "Ache or spasm in the lower back, worse with bending or lifting, no leg symptoms.", cause: "Lifting with a bent back, sudden twisting, long sitting.", severity: "self" },
      { name: "Slipped disc with sciatica", aka: "Herniated / prolapsed disc", what: "The soft cushion between two spine bones bulges and presses on a nerve.", signs: "Back pain with shooting pain, tingling or numbness down one leg, worse with coughing or sitting.", cause: "Lifting, twisting, or wear over time.", severity: "doctor" },
      { name: "Stiff neck", aka: "Neck strain / 'text neck'", what: "Strained or tight neck muscles.", signs: "Pain and stiffness turning the head, sometimes headache.", cause: "Looking down at phones or laptops, awkward sleeping position, stress.", severity: "self" },
      { name: "Cervical spondylosis", aka: "Neck wear and tear", what: "Age-related wear of the neck discs and joints.", signs: "Neck stiffness and ache; sometimes arm tingling if a nerve is pinched.", cause: "Ageing, long-term posture.", severity: "doctor" },
      { name: "Spinal stenosis", what: "Narrowing of the spinal canal that squeezes the nerves, mostly in older adults.", signs: "Leg pain, heaviness or numbness when walking that eases when sitting or bending forward.", cause: "Wear and tear of the spine with age.", severity: "doctor" },
      { name: "Compression fracture", what: "A spine bone collapses, usually because of weak bones (osteoporosis).", signs: "Sudden back pain after a minor fall, lift or even a cough, especially in older women.", cause: "Osteoporosis, long-term steroid use.", severity: "doctor" },
    ],
    selfCare: ["Keep moving gently; short walks are better than bed rest.", "Heat packs often ease muscle spasm.", "Change position every 30–45 minutes when sitting; raise your screen to eye level.", "Lift with your knees bent and the load close to your body."],
    redFlags: ["Numbness around the groin or buttocks, or new trouble controlling bladder or bowels (emergency: call 995)", "Weakness in the legs that is getting worse", "Back pain with fever, weight loss or a history of cancer", "Severe pain after a fall or accident"],
    symptomIds: ["back-pain", "muscle-spasm"],
  },
  {
    key: "hip",
    title: "Hip",
    icon: "🦴",
    intro: "Hip pain can come from the joint itself (often felt in the groin), the tissues on the side of the hip, or be referred from the lower back.",
    injuries: [
      { name: "Hip osteoarthritis", aka: "Wear and tear", what: "Thinning of the cartilage in the hip joint.", signs: "Groin or thigh pain, stiffness putting on socks or shoes, limping.", cause: "Age, family history, old hip problems.", severity: "doctor" },
      { name: "Outer hip pain", aka: "Trochanteric bursitis / gluteal tendinopathy", what: "Irritation of the tendons and fluid sac on the side of the hip.", signs: "Pain on the outer hip, worse lying on that side, climbing stairs or standing on one leg.", cause: "Weak hip muscles, crossing legs, sudden increase in walking; common in women over 40.", severity: "self" },
      { name: "Groin or hip flexor strain", what: "A pulled muscle at the front of the hip or inner thigh.", signs: "Sharp groin pain when kicking, sprinting or lifting the knee.", cause: "Football, futsal, sprinting, sudden change of direction.", severity: "self" },
      { name: "Labral tear", what: "A tear in the ring of cartilage around the hip socket.", signs: "Deep groin pain with clicking, catching or locking.", cause: "Twisting sports, hip shape differences.", severity: "doctor" },
      { name: "Hip fracture", aka: "Broken hip", what: "A break at the top of the thigh bone, usually in older adults with weak bones.", signs: "Cannot stand or walk after a fall, leg may look shorter or turned outward.", cause: "A fall, often at home.", severity: "urgent" },
    ],
    selfCare: ["Avoid lying on the painful side; a pillow between the knees helps.", "Avoid crossing your legs or sitting in very low chairs.", "Gentle hip strengthening and walking keep the joint moving.", "Prevent falls at home: good lighting, non-slip mats, grab bars."],
    redFlags: ["Cannot stand or walk after a fall (call 995)", "Hip pain with fever or feeling very unwell", "Hip pain in a child with a limp"],
    symptomIds: ["joint-pain", "sprain"],
  },
  {
    key: "general",
    title: "Joint pain & injury (any joint)",
    icon: "🩹",
    intro: "Joint problems fall into two broad groups: injuries (from a twist, fall or overuse) and arthritis (inflammation or wear of the joint).",
    injuries: [
      { name: "Sprain or strain", what: "A sprain is a stretched ligament (joint); a strain is a stretched muscle or tendon.", signs: "Pain, swelling and bruising after a twist or overstretch.", cause: "Sports, falls, lifting.", severity: "self" },
      { name: "Tendinitis", aka: "Tendinopathy", what: "Overload of a tendon (the cord joining muscle to bone).", signs: "Ache with use, tender to press, stiffness after rest.", cause: "Repetitive movements, sudden increase in activity.", severity: "self" },
      { name: "Osteoarthritis", what: "Gradual wear of joint cartilage, most often knees, hips, hands and spine.", signs: "Ache with use, stiffness under 30 minutes in the morning, creaking.", cause: "Age, weight, previous injury.", severity: "doctor" },
      { name: "Rheumatoid arthritis", what: "The immune system attacks the joint lining.", signs: "Swollen, warm small joints of hands and feet on both sides, morning stiffness over 30 minutes, tiredness.", cause: "Autoimmune; more common in women.", severity: "doctor" },
      { name: "Gout", what: "Uric acid crystals inflame a joint.", signs: "Sudden, very painful, hot, red joint, often the big toe.", cause: "High uric acid, alcohol, rich foods, some water pills.", severity: "doctor" },
      { name: "Septic arthritis", aka: "Joint infection", what: "Bacteria infect the joint. This is an emergency.", signs: "One very hot, swollen, painful joint, cannot move it, with fever.", cause: "Infection spreading through the blood, a wound or an injection.", severity: "urgent" },
      { name: "Dislocation or fracture", what: "Bones knocked out of place or broken.", signs: "Severe pain, deformity, unable to use the limb.", cause: "Falls, sports, accidents.", severity: "urgent" },
    ],
    selfCare: [RICE, "Painkillers or anti-inflammatory gels may help short term; check with a pharmacist first.", "Keep the joint moving gently once the first few days have passed.", "Gradual strengthening exercises protect joints in the long term."],
    redFlags: ["Hot, swollen joint with fever", "Deformity, or cannot use or bear weight on the limb", "Numbness, pins and needles or a cold, pale limb after injury", "Pain that is getting worse after 1–2 weeks of self-care"],
    symptomIds: ["joint-pain", "sprain", "gout"],
  },
];
