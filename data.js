window.REGPATH_DATA = {

  disclaimer: "This brief is a structured first pass, not legal or regulatory advice. Classification and dossier requirements must be confirmed against the current NMPA Medical Device Classification Catalogue and the acceptance requirements of the competent authority. Every claim is meant to be checked by a qualified regulatory professional before it is used.",

  questions: [
    {
      id: "purpose",
      label: "What is the product meant to do?",
      hint: "Pick the closest fit. Wording of the intended use drives classification more than the technology does.",
      options: [
        { v: "diagnose", t: "Diagnose or aid diagnosis", w: 3 },
        { v: "treat", t: "Treat, alleviate or replace", w: 4 },
        { v: "monitor", t: "Monitor a condition or vital sign", w: 2 },
        { v: "prevent", t: "Prevent disease", w: 2 },
        { v: "wellness", t: "Wellness, fitness or lifestyle only", w: 0 },
        { v: "research", t: "Research use, not clinical care", w: 1 }
      ]
    },
    {
      id: "form",
      label: "What form does it take?",
      hint: "Software that runs on a phone or in the cloud is regulated as a device when its intended use is medical.",
      options: [
        { v: "software", t: "Software only", w: 1 },
        { v: "hardware", t: "Hardware only", w: 0 },
        { v: "combined", t: "Software plus hardware", w: 1 },
        { v: "ivd_reagent", t: "IVD reagent or kit", w: 3 },
        { v: "ivd_instrument", t: "IVD instrument or system", w: 2 }
      ]
    },
    {
      id: "contact",
      label: "How does it touch the patient?",
      hint: "Contact duration and invasiveness are explicit classification determinants.",
      options: [
        { v: "none", t: "No patient contact", w: 0 },
        { v: "surface_short", t: "Surface contact, under 24 hours", w: 1 },
        { v: "surface_long", t: "Surface contact, over 24 hours", w: 2 },
        { v: "invasive", t: "Surgically invasive, transient", w: 3 },
        { v: "implant", t: "Implanted or long-term indwelling", w: 4 }
      ]
    },
    {
      id: "energy",
      label: "Is it an active device, meaning it needs power to work?",
      hint: "Sensing devices are active too. Active status is a classification determinant even when nothing is delivered to the body.",
      options: [
        { v: "active", t: "Yes, it is powered", w: 2 },
        { v: "passive", t: "No, passive", w: 0 }
      ]
    },
    {
      id: "users",
      label: "Who operates it?",
      hint: "Lay-user operation usually adds a usability and risk burden.",
      options: [
        { v: "clinician", t: "Trained clinician", w: 0 },
        { v: "lay", t: "Patient or consumer", w: 1 },
        { v: "both", t: "Both", w: 1 }
      ]
    },
    {
      id: "sterile",
      label: "Is it supplied sterile?",
      hint: "A sterile barrier brings sterilization validation and aseptic processing into the dossier.",
      options: [
        { v: "sterile", t: "Yes, sterile", w: 1 },
        { v: "non_sterile", t: "No, non-sterile", w: 0 }
      ]
    },
    {
      id: "ivd_use",
      label: "If it is an IVD, what is it used for?",
      hint: "Blood screening and transplant matching reagents are treated as the highest risk group.",
      options: [
        { v: "na", t: "Not an IVD", w: 0 },
        { v: "blood", t: "Blood screening or transplant matching", w: 3 },
        { v: "other", t: "Other diagnostic use", w: 0 }
      ]
    },
    {
      id: "applicant",
      label: "Where is the manufacturer based?",
      hint: "Imported devices are registered with NMPA through a nominated domestic agent. Domestic Class II and III devices go to the provincial authority.",
      options: [
        { v: "domestic", t: "Inside China", w: 0 },
        { v: "overseas", t: "Outside China", w: 0 }
      ]
    },
    {
      id: "claims",
      label: "How will you describe it publicly?",
      hint: "Marketing claims can pull a wellness product into device territory on their own.",
      options: [
        { v: "disease", t: "Prevents, diagnoses or treats a disease", w: 2 },
        { v: "wellness", t: "Wellness only, no disease claim", w: 0 },
        { v: "unsure", t: "Not settled yet", w: 1 }
      ]
    }
  ],

  bands: {
    I: {
      name: "Class I, record filing (备案)",
      authority: "Municipal Medical Products Administration where the filer is registered",
      pathway: "Record filing, no registration certificate. The product may be marketed once the filing is accepted.",
      confidence: "Medium",
      note: "Class I is the narrowest band. Most founders who assume they are Class I find that the intended-use wording or the contact duration pushes them up one band."
    },
    II: {
      name: "Class II, registration (注册)",
      authority: "Provincial Medical Products Administration",
      pathway: "Registration with the provincial authority, including technical review and a quality management system inspection.",
      confidence: "Medium",
      note: "Class II is the most common landing zone for software-led and non-implantable products. Clinical evaluation is usually satisfied through an equivalence route or the exemption catalogue, but that judgement needs a documented rationale."
    },
    III: {
      name: "Class III, registration (注册)",
      authority: "National Medical Products Administration (NMPA)",
      pathway: "Registration with NMPA, typically with clinical evidence and a fuller technical dossier. Certain Class III products also need clinical trial approval before the trial starts.",
      confidence: "Medium",
      note: "Implants, life-supporting devices, and IVD reagents used for blood safety screening sit here. Expect a longer evidence chain and a higher bar for the clinical evaluation report."
    },
    NONE: {
      name: "Likely outside device regulation, on the current description",
      authority: "None, unless the claims change",
      pathway: "No device filing or registration on the current intended use. The risk sits in the claims, not the technology.",
      confidence: "Low",
      note: "Wellness positioning keeps a product out of device scope only while the claims stay non-medical. One disease claim in the app store copy or the pitch deck can change the answer."
    }
  },

  dossiers: {
    I: [
      "Record filing form and applicant qualifications",
      "Product technical requirements",
      "Test report, self-test or from a qualified lab",
      "Instructions for use and labels",
      "Manufacturing quality system statement",
      "Clinical evaluation exemption rationale",
      "Risk analysis report"
    ],
    II: [
      "Registration application form and applicant qualifications",
      "Product technical requirements and test report from a qualified lab",
      "Clinical evaluation dossier, equivalence route or exemption rationale",
      "Quality management system inspection materials",
      "Instructions for use, labels and packaging",
      "Research materials: software, biocompatibility, sterilization as applicable",
      "Risk analysis and usability documentation"
    ],
    III: [
      "Everything required for Class II",
      "Clinical trial approval, where the product falls in the regulated trial scope",
      "Full clinical evaluation report, or a trial conducted to the required standard",
      "Algorithm research and cybersecurity documentation for software-led products",
      "Post-market surveillance and tracing arrangements",
      "Expert consultation materials where the review centre asks for them"
    ]
  },

  timelines: {
    I: "Typically one to three months from a complete filing, assuming no deficiency notice.",
    II: "Typically twelve to twenty-four months end to end, including type testing, clinical evaluation and quality system inspection. Deficiency notices add time.",
    III: "Typically twenty-four to thirty-six months, driven by clinical evidence and the review queue.",
    NONE: "No regulatory timeline. Budget instead for a claims review before any public launch."
  },

  pitfalls: {
    I: [
      "Writing the intended use broadly, which quietly moves the product to Class II",
      "Assuming a software feature is out of scope because it is free to users",
      "Filing with a technical requirement that does not match the shipped product"
    ],
    II: [
      "Misjudging the clinical exemption catalogue and skipping a documented rationale",
      "Underestimating software research, cybersecurity and algorithm validation when the product contains an algorithm",
      "Test samples that differ from the production version",
      "Labels and claims that go beyond the registered intended use"
    ],
    III: [
      "Treating a pilot study as sufficient clinical evidence",
      "Starting a regulated trial before approval",
      "Cybersecurity and algorithm traceability documented after the fact",
      "Post-market obligations planned late, then blocking the launch"
    ],
    NONE: [
      "A disease claim appearing in marketing copy after the regulatory decision",
      "Assuming a wellness product stays out of scope forever"
    ]
  },

  openQuestions: [
    "Write the intended use in one sentence, aligned with the IFU, the label and the testing scope.",
    "State the contact duration and whether the device breaches the body surface.",
    "Confirm whether any algorithm output drives a clinical decision, and how.",
    "Identify one already-approved predicate device you could compare against, or confirm that a clinical trial is required.",
    "Confirm the sterilization method and shelf life, if the product is sterile.",
    "Decide whether you will seek a classification definition ruling before filing."
  ],

  sources: [
    "Medical Devices Supervision and Administration Regulation, State Council Order No. 739, effective June 2021",
    "Medical Device Classification Rules and the Medical Device Classification Catalogue, NMPA",
    "Medical Device Registration and Record Filing Administration Measures, NMPA",
    "Catalogue of medical devices exempt from clinical evaluation, NMPA",
    "NMPA technical review guidance for software and active devices"
  ]
};
