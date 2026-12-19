export type AwareClass = 'ACCESS' | 'WATCH' | 'RESERVE';

export type ConditionId =
  | 'uti-uncomplicated'
  | 'uti-complicated'
  | 'cap-nonsevere'
  | 'cap-severe'
  | 'bacterial-meningitis'
  | 'sepsis-adult'
  | 'neonatal-sepsis'
  | 'typhoid'
  | 'watery-diarrhea'
  | 'dysentery'
  | 'pid-sti'
  | 'skin-soft-tissue'
  | 'surgical-prophylaxis';

export interface ConditionStewardship {
  id: ConditionId;
  name: string;
  group: string;
  awareClass: AwareClass;
  ceftriaxoneRole: string;
  immediateAlternative: {
    drug: string;
    route: string;
    typicalDuration: string;
  };
  ucgCitation: string;
  keyPrecautions: {
    pregnancy: string;
    renal: string;
    esbl: string;
  };
}

export const conditionStewardship = [
  {
    id: 'uti-uncomplicated',
    name: 'Uncomplicated UTI (cystitis)',
    group: 'Urinary',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Usually inappropriate for uncomplicated lower UTI; an unnecessarily broad parenteral choice. A CTX-M-positive strip does not establish a UTI, but if infection is clinically confirmed, avoid relying on ceftriaxone and obtain culture/susceptibility where indicated. A negative strip does not rule out other resistance.',
    immediateAlternative: {
      drug: 'Nitrofurantoin (when clinically suitable)',
      route: 'Oral',
      typicalDuration: '5–7 days in the UCG 2023 regimen',
    },
    ucgCitation: 'UCG 2023 §7.2.1, Acute Cystitis (pp. 458–459); pregnancy: §16.2.6.',
    keyPrecautions: {
      pregnancy: 'The cystitis regimen cited is for non-pregnant women. Use the pregnancy-specific UCG pathway; do not assume nitrofurantoin is appropriate at every gestational stage.',
      renal: 'Check renal function: reduced renal function can make nitrofurantoin unsuitable or ineffective. Review age, allergies, and current medicines.',
      esbl: 'CTX-M detection is presumptive and is not proof of infection or susceptibility. Nitrofurantoin is a lower-UTI option only; it is not suitable for pyelonephritis, bacteraemia, or sepsis.',
    },
  },
  {
    id: 'uti-complicated',
    name: 'Complicated UTI / Pyelonephritis',
    group: 'Urinary',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Appropriate in severe cases or when outpatient therapy fails, per UCG; not a default for every UTI. A positive CTX-M result in a confirmed infection makes ceftriaxone unreliable pending culture/susceptibility. A negative result does not rule out other resistance.',
    immediateAlternative: {
      drug: 'Gentamicin, with or without ampicillin, as a clinician-selected UCG alternative',
      route: 'Intravenous (gentamicin); ampicillin IV if indicated',
      typicalDuration: 'Individualize to response, cultures, and source; UCG describes 10 days total when stepping down after initial parenteral treatment.',
    },
    ucgCitation: 'UCG 2023 §7.2.2, Acute Pyelonephritis (pp. 460–462).',
    keyPrecautions: {
      pregnancy: 'Pregnancy is a pyelonephritis risk factor and requires urgent pregnancy-specific assessment and treatment.',
      renal: 'Check renal function and monitor closely with gentamicin; dosing and duration require clinician review.',
      esbl: 'Do not treat a strip result alone. With clinically confirmed CTX-M ESBL infection, avoid relying on ceftriaxone and seek culture/susceptibility and senior review; a negative strip cannot exclude other resistance.',
    },
  },
  {
    id: 'cap-nonsevere',
    name: 'Community-acquired pneumonia (non-severe)',
    group: 'Respiratory',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Generally inappropriate for ambulatory moderate/non-severe pneumonia when oral Access therapy is suitable. A CTX-M result does not diagnose pneumonia; if positive in a confirmed infection, ceftriaxone may be unreliable. A negative result does not establish susceptibility.',
    immediateAlternative: {
      drug: 'Amoxicillin',
      route: 'Oral',
      typicalDuration: '5 days in the UCG 2023 regimen',
    },
    ucgCitation: 'UCG 2023 §5.2.9.3, Pneumonia in Children >5 years and Adults (p. 363); children 2 months–5 years: §5.2.9.2 (pp. 360–362).',
    keyPrecautions: {
      pregnancy: 'Assess pregnancy and severity; select treatment against pregnancy-specific guidance and allergy history.',
      renal: 'Review renal function when clinically indicated and adjust medicines under local prescribing guidance.',
      esbl: 'CTX-M does not identify the infection source. Do not broaden pneumonia treatment based on the strip alone; use microbiology when indicated.',
    },
  },
  {
    id: 'cap-severe',
    name: 'Community-acquired pneumonia (severe)',
    group: 'Respiratory',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'UCG reserves ceftriaxone as a second-line option when severe pneumonia is not improving after 48 hours of first-line therapy. If CTX-M is detected in a clinically confirmed infection, do not rely on ceftriaxone while urgently reviewing cultures and local escalation guidance. A negative result does not rule out other resistance.',
    immediateAlternative: {
      drug: 'Benzylpenicillin plus gentamicin (initial UCG regimen)',
      route: 'Intravenous or intramuscular',
      typicalDuration: 'At least 5 days; UCG allows 5–10 days based on response and clinical review.',
    },
    ucgCitation: 'UCG 2023 §5.2.9.3, Pneumonia in Children >5 years and Adults (pp. 363–364); children 2 months–5 years: §5.2.9.2 (pp. 360–362).',
    keyPrecautions: {
      pregnancy: 'Severe pneumonia needs urgent admission and clinician-led pregnancy-specific management.',
      renal: 'Assess renal function and monitor gentamicin toxicity; adjust treatment using local protocol.',
      esbl: 'A CTX-M-positive strip is not a diagnosis or susceptibility panel. Do not delay stabilization, referral, cultures, or facility severe-infection protocol.',
    },
  },
  {
    id: 'bacterial-meningitis',
    name: 'Acute bacterial meningitis',
    group: 'Central nervous system',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Appropriate as initial empiric therapy in UCG for suspected bacterial meningitis, with urgent referral. A CTX-M-positive result in a confirmed infection raises concern that ceftriaxone may be unreliable; it must not delay emergency referral, cultures, or specialist-directed treatment. A negative result does not rule out resistance.',
    immediateAlternative: {
      drug: 'Chloramphenicol if ceftriaxone is unavailable or the patient is not improving (UCG alternative)',
      route: 'Intravenous or intramuscular; oral step-down only after clinical improvement and clinician review',
      typicalDuration: 'Up to 14 days in the UCG regimen; organism-specific duration and specialist review are essential.',
    },
    ucgCitation: 'UCG 2023 §2.1.5, Meningitis (pp. 107–110); neonatal meningitis: §2.1.5.1 (pp. 111–112).',
    keyPrecautions: {
      pregnancy: 'Emergency hospital assessment is required; treatment choices depend on pregnancy and likely organism.',
      renal: 'Review renal/hepatic function and drug-specific monitoring with the treating team.',
      esbl: 'The strip is not a cerebrospinal-fluid or blood culture and cannot select a meningitis regimen. CTX-M detection calls for urgent specialist and susceptibility review, not an automatic substitute.',
    },
  },
  {
    id: 'sepsis-adult',
    name: 'Sepsis / Severe sepsis (adult)',
    group: 'Sepsis',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'UCG directs immediate IV therapy according to the identified focus; it does not make ceftriaxone a universal sepsis regimen. If CTX-M is detected in a confirmed infection, ceftriaxone may be unreliable and urgent senior review/culture is needed. A negative strip cannot exclude other resistance.',
    immediateAlternative: {
      drug: 'Gentamicin plus cloxacillin (UCG option when the focus is unknown)',
      route: 'Intravenous',
      typicalDuration: 'No single duration applies: determine from infection source, cultures, clinical response, and facility sepsis policy.',
    },
    ucgCitation: 'UCG 2023 §2.1.7, Septicaemia (pp. 115–117); septic shock: §2.1.7.2 (p. 118).',
    keyPrecautions: {
      pregnancy: 'Urgent sepsis assessment and resuscitation take priority; involve obstetric services when pregnant or recently postpartum.',
      renal: 'Monitor renal function and urine output; gentamicin requires careful dosing and toxicity monitoring.',
      esbl: 'Do not delay sepsis care for the strip. A positive result is only a presumptive resistance marker; obtain cultures when feasible and follow local escalation/de-escalation protocols.',
    },
  },
  {
    id: 'neonatal-sepsis',
    name: 'Neonatal sepsis',
    group: 'Sepsis',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Not UCG first-line for neonatal septicaemia; UCG describes ceftriaxone only if there is no improvement after 48–72 hours on initial therapy. A CTX-M-positive result in a clinically confirmed infection requires immediate neonatal specialist review; do not rely on ceftriaxone. A negative result does not rule out other resistance.',
    immediateAlternative: {
      drug: 'Ampicillin plus gentamicin',
      route: 'Intravenous',
      typicalDuration: '10 days in the UCG first-line regimen; neonatal meningitis requires a different, longer pathway.',
    },
    ucgCitation: 'UCG 2023 §2.1.7.1, Neonatal Septicaemia (pp. 117–118); neonatal meningitis: §2.1.5.1 (pp. 111–112).',
    keyPrecautions: {
      pregnancy: 'Not applicable to the neonate; maternal/perinatal history may affect clinical assessment.',
      renal: 'Neonatal renal function and gestational/postnatal age affect aminoglycoside monitoring and dosing.',
      esbl: 'Do not use the strip as a neonatal diagnosis or susceptibility result. Urgent hospital referral, blood cultures when feasible, and neonatal protocol are required.',
    },
  },
  {
    id: 'typhoid',
    name: 'Typhoid / Enteric fever',
    group: 'Gastrointestinal',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'UCG uses ceftriaxone for severe/resistant disease or pregnancy, not as the default for every suspected case; confirm with culture where feasible. A CTX-M-positive result in a confirmed infection makes ceftriaxone unreliable pending specialist and susceptibility review. A negative result does not prove susceptibility.',
    immediateAlternative: {
      drug: 'Amoxicillin only when supported by susceptibility and clinician review (UCG pregnancy alternative)',
      route: 'Oral',
      typicalDuration: '10 days in the UCG alternative regimen.',
    },
    ucgCitation: 'UCG 2023 §2.1.9, Typhoid Fever (Enteric Fever) (pp. 124–125).',
    keyPrecautions: {
      pregnancy: 'Pregnancy changes recommended options; the UCG lists amoxicillin as an alternative in pregnancy. Confirm susceptibility and seek clinician review.',
      renal: 'Review renal function for medicine selection and dosing, particularly in severe illness.',
      esbl: 'CTX-M does not confirm typhoid or identify Salmonella. Obtain blood/stool culture and susceptibility where possible; do not escalate on strip result alone.',
    },
  },
  {
    id: 'watery-diarrhea',
    name: 'Acute watery diarrhea',
    group: 'Gastrointestinal',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Usually inappropriate: uncomplicated acute watery diarrhea is managed with rehydration and cause assessment, not routine ceftriaxone. If severe cholera or another bacterial infection is suspected, use the relevant local protocol. CTX-M results do not diagnose the cause; a positive result alone is not an indication for antibiotics.',
    immediateAlternative: {
      drug: 'No antibiotic routinely; oral rehydration solution. For suspected cholera when antimicrobial treatment is indicated, UCG lists doxycycline as an option.',
      route: 'Oral',
      typicalDuration: 'Rehydration until adequately hydrated; conditional cholera option is a single dose under clinician guidance.',
    },
    ucgCitation: 'UCG 2023 §6.1.5, Diarrhoea (pp. 402–404); cholera treatment: §6.2.3 (pp. 407–408).',
    keyPrecautions: {
      pregnancy: 'Prioritize rehydration and assess dehydration urgently. Doxycycline is generally avoided in pregnancy; use the local cholera/pregnancy protocol.',
      renal: 'Assess dehydration, urine output, and renal risk; replace fluids appropriately and refer for shock or severe dehydration.',
      esbl: 'A strip result does not identify a diarrheal pathogen. Do not give ceftriaxone or another antibiotic solely because of CTX-M detection.',
    },
  },
  {
    id: 'dysentery',
    name: 'Dysentery',
    group: 'Gastrointestinal',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Not a routine first choice for dysentery; determine whether the cause is bacterial, amoebic, or another condition and rehydrate. CTX-M positivity does not establish the cause or justify ceftriaxone; a negative test does not identify a susceptible pathogen.',
    immediateAlternative: {
      drug: 'If amoebiasis is clinically established, metronidazole; otherwise investigate and follow the cause-specific dysentery protocol (no single empiric alternative for all bloody diarrhea).',
      route: 'Oral',
      typicalDuration: '10 days for the UCG amoebic dysentery regimen; not a regimen for bacillary dysentery.',
    },
    ucgCitation: 'UCG 2023 §6.2.1, Amoebiasis (pp. 405–406); §6.2.2, Bacillary Dysentery (pp. 407–408).',
    keyPrecautions: {
      pregnancy: 'Pregnancy changes antiprotozoal/antibiotic choices; UCG cautions against metronidazole/tinidazole in the first trimester.',
      renal: 'Assess dehydration and renal status; urgent review is needed for shock, inability to drink, fever, or severe illness.',
      esbl: 'A CTX-M result cannot distinguish Shigella from amoebiasis or other causes. Use stool testing and clinician review rather than selecting treatment from the strip.',
    },
  },
  {
    id: 'pid-sti',
    name: 'PID / STI syndromic care',
    group: 'Sexual and reproductive health',
    awareClass: 'WATCH',
    ceftriaxoneRole: 'Ceftriaxone is included in UCG outpatient PID coverage for gonorrhoea, and in parenteral treatment for severe/non-improving PID. A CTX-M-positive result is not an STI test; if a bacterial infection is confirmed, review ceftriaxone reliability and obtain appropriate testing. Do not omit necessary polymicrobial coverage.',
    immediateAlternative: {
      drug: 'Cefixime plus doxycycline and metronidazole (UCG outpatient alternative when ceftriaxone is unavailable; complete combination coverage)',
      route: 'Oral',
      typicalDuration: 'Cefixime single dose plus doxycycline and metronidazole for 14 days.',
    },
    ucgCitation: 'UCG 2023 §14.1.2, Pelvic Inflammatory Disease (pp. 645–647); STI overview: §3.2.3 (p. 283).',
    keyPrecautions: {
      pregnancy: 'Obtain pregnancy test and use the UCG pregnancy-specific regimen; UCG substitutes erythromycin for doxycycline in pregnancy.',
      renal: 'Review renal function and medicine suitability; assess for abscess, ectopic pregnancy, or severe disease requiring referral.',
      esbl: 'CTX-M strip results do not test for gonorrhoea/chlamydia or diagnose PID. Use STI testing and partner management; avoid assuming the regimen treats a CTX-M-producing pathogen.',
    },
  },
  {
    id: 'skin-soft-tissue',
    name: 'Skin & soft-tissue infection',
    group: 'Skin and surgery',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'UCG reserves IV ceftriaxone for severe cellulitis; it is not routine for uncomplicated cellulitis. If CTX-M is detected in a confirmed infection, ceftriaxone may be unreliable; obtain cultures when indicated and assess for other likely organisms. A negative result does not rule out resistance.',
    immediateAlternative: {
      drug: 'Cloxacillin',
      route: 'Oral for uncomplicated cellulitis; IV/IM assessment and escalation for severe disease',
      typicalDuration: '7 days for the UCG oral cellulitis regimen; reassess response and severity.',
    },
    ucgCitation: 'UCG 2023 §22.1.3, Cellulitis and Erysipelas (pp. 977–979).',
    keyPrecautions: {
      pregnancy: 'Review pregnancy and allergy status; urgent assessment for systemic illness or rapidly progressive infection.',
      renal: 'Review organ function and medicine dosing when clinically indicated; assess hydration in severe infection.',
      esbl: 'CTX-M does not identify the organism or prove a skin infection. It does not replace examination, source control, or culture of suitable specimens.',
    },
  },
  {
    id: 'surgical-prophylaxis',
    name: 'Surgical antibiotic prophylaxis',
    group: 'Skin and surgery',
    awareClass: 'ACCESS',
    ceftriaxoneRole: 'Generally inappropriate as routine prophylaxis: UCG says most uncomplicated clean procedures do not need antibiotics, and most indicated prophylaxis is a single pre-incision dose under institutional protocol. CTX-M testing does not guide prophylaxis; do not broaden prophylaxis based on a strip result.',
    immediateAlternative: {
      drug: 'Cefazolin when indicated by the procedure-specific institutional protocol',
      route: 'Intravenous before incision',
      typicalDuration: 'Usually one pre-operative dose; routine post-operative antibiotics are not recommended for most surgeries.',
    },
    ucgCitation: 'UCG 2023 §24.1.5, Surgical Antibiotic Prophylaxis (pp. 1046–1047).',
    keyPrecautions: {
      pregnancy: 'Use procedure-specific obstetric and facility protocols; prophylaxis is not a substitute for treatment of an established infection.',
      renal: 'Consider renal function if the protocol requires redosing or an alternative agent.',
      esbl: 'CTX-M strip testing is not a surgical-site screen and should not be used to select prophylaxis. Follow the local procedure-specific protocol.',
    },
  },
] satisfies readonly ConditionStewardship[];
