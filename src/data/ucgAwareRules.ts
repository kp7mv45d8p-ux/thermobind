export type StripOutcome = 'positive' | 'negative' | 'invalid' | 'unread';
export type Syndrome = 'uti' | 'sepsis' | 'other';
export type Stability = 'stable' | 'unstable';
export type Pregnancy = 'yes' | 'no' | 'unknown';
export type RenalConcern = 'yes' | 'no' | 'unknown';
export type AwareCategory = 'Access' | 'Watch' | 'Reserve' | 'Guidance';

export interface ClinicalContext {
  syndrome: Syndrome;
  stability: Stability;
  pregnancy: Pregnancy;
  renalConcern: RenalConcern;
}

export interface AdviceCard {
  label: string;
  title: string;
  body: string;
  category?: AwareCategory;
  tone: 'stop' | 'primary' | 'caution' | 'next';
}

export interface StewardshipAdvice {
  headline: string;
  summary: string;
  cards: AdviceCard[];
  urgent: boolean;
}

export interface ReferenceEntry {
  id: string;
  title: string;
  category: AwareCategory;
  tags: string[];
  sourceType: 'Established concept' | 'Prototype decision support';
  text: string;
}

export const presets: Array<{ label: string; outcome: StripOutcome; context: ClinicalContext }> = [
  {
    label: 'Outpatient UTI · CTX-M positive',
    outcome: 'positive',
    context: { syndrome: 'uti', stability: 'stable', pregnancy: 'no', renalConcern: 'no' },
  },
  {
    label: 'Severe sepsis · CTX-M positive',
    outcome: 'positive',
    context: { syndrome: 'sepsis', stability: 'unstable', pregnancy: 'unknown', renalConcern: 'unknown' },
  },
  {
    label: 'Outpatient UTI · CTX-M not detected',
    outcome: 'negative',
    context: { syndrome: 'uti', stability: 'stable', pregnancy: 'no', renalConcern: 'no' },
  },
];

export const referenceEntries: ReferenceEntry[] = [
  {
    id: 'ctxm',
    title: 'What a CTX-M line means',
    category: 'Guidance',
    tags: ['test interpretation', 'ESBL', 'CTX-M'],
    sourceType: 'Established concept',
    text: 'A valid positive line is a presumptive detection of CTX-M-family ESBL. It does not identify the organism, prove the infection source, or provide a susceptibility profile.',
  },
  {
    id: 'negative',
    title: 'A negative result is not an all-clear',
    category: 'Guidance',
    tags: ['test interpretation', 'limitations'],
    sourceType: 'Established concept',
    text: 'A valid negative means CTX-M was not detected by this assay. Other ESBL mechanisms, resistance determinants, and causes of illness remain possible. Interpret alongside clinical assessment and local testing.',
  },
  {
    id: 'ucg',
    title: 'Uganda Clinical Guidelines come first',
    category: 'Guidance',
    tags: ['Uganda', 'UCG', 'local protocol'],
    sourceType: 'Established concept',
    text: 'Use the current Uganda Clinical Guidelines, facility antimicrobial policy, culture and susceptibility results, and referral pathways. This prototype does not reproduce or replace a complete UCG regimen.',
  },
  {
    id: 'avoid',
    title: 'Avoid relying on likely-inactive beta-lactams',
    category: 'Guidance',
    tags: ['CTX-M', 'ESBL', 'ceftriaxone', 'cefixime', 'amoxicillin'],
    sourceType: 'Prototype decision support',
    text: 'With confirmed CTX-M ESBL infection, ceftriaxone, cefixime, and amoxicillin are generally unreliable. Do not treat this strip result alone as proof of infection; verify clinically and use susceptibility data where available.',
  },
  {
    id: 'access',
    title: 'Access options need the right syndrome',
    category: 'Access',
    tags: ['UTI', 'lower urinary tract', 'susceptibility'],
    sourceType: 'Prototype decision support',
    text: 'For a stable, uncomplicated lower UTI, an oral Access-category option may be considered only when it fits current UCG/facility guidance and likely or measured susceptibility. A lower-UTI option is not appropriate for sepsis, pyelonephritis, or systemic illness.',
  },
  {
    id: 'watch',
    title: 'Watch antibiotics: use with a clear indication',
    category: 'Watch',
    tags: ['AWaRe', 'review', 'antibiotic stewardship'],
    sourceType: 'Established concept',
    text: 'WHO AWaRe groups antibiotics as Access, Watch, or Reserve to support stewardship. Follow current local guidance and preserve Watch agents through an appropriate indication, review, and de-escalation when results permit.',
  },
  {
    id: 'reserve',
    title: 'Reserve agents require senior review',
    category: 'Reserve',
    tags: ['carbapenem', 'sepsis', 'susceptibility'],
    sourceType: 'Prototype decision support',
    text: 'A carbapenem is a Reserve-category option in the WHO AWaRe framework. Consideration requires clinician/pharmacist review, syndrome severity, local policy and availability, renal assessment, and culture/susceptibility when obtainable. Not an automatic result of a positive strip.',
  },
  {
    id: 'safety',
    title: 'Pregnancy, renal function, and severity change decisions',
    category: 'Guidance',
    tags: ['pregnancy', 'renal', 'severity'],
    sourceType: 'Established concept',
    text: 'Confirm pregnancy and renal considerations through routine clinical care. They may change suitable medicines, dose, urgency, or referral; this prototype does not calculate doses or individualize a prescription.',
  },
];

export function getStewardshipAdvice(
  outcome: StripOutcome,
  context: ClinicalContext,
): StewardshipAdvice {
  const contextReview = [
    context.pregnancy === 'yes' ? 'Pregnancy is possible or confirmed: use pregnancy-specific UCG guidance.' : context.pregnancy === 'unknown' ? 'Pregnancy status is not assessed.' : '',
    context.renalConcern === 'yes' ? 'Renal concern is recorded: confirm renal function and review medicine suitability/dosing.' : context.renalConcern === 'unknown' ? 'Renal status is not assessed.' : '',
  ].filter(Boolean).join(' ');

  if (outcome === 'invalid' || outcome === 'unread') {
    return {
      headline: outcome === 'invalid' ? 'Result invalid' : 'No result selected',
      summary: 'Do not interpret the test. Repeat using the kit instructions and an in-date test, or use another validated diagnostic pathway.',
      urgent: context.stability === 'unstable',
      cards: [
        { label: 'Next clinical action', title: 'Repeat or use another test', body: 'No control line means the strip cannot be read. Do not use this result to guide antibiotic decisions.', tone: 'next' },
        { label: 'Clinical safety', title: context.stability === 'unstable' ? 'Escalate now' : 'Treat the patient, not the strip', body: context.stability === 'unstable' ? 'Urgent assessment and facility sepsis protocol take priority over repeating this test.' : 'Base care on clinical assessment and current local guidance while arranging a valid result if it will change management.', tone: 'caution' },
      ],
    };
  }

  if (outcome === 'negative') {
    return {
      headline: 'CTX-M not detected',
      summary: 'A valid negative only means this assay did not detect CTX-M. It does not rule out other resistance or replace syndrome-based assessment.',
      urgent: context.stability === 'unstable',
      cards: [
        { label: 'Interpretation', title: 'Do not assume susceptibility', body: 'Other ESBL mechanisms and resistance remain possible. Use culture/susceptibility and local UCG guidance when indicated.', tone: 'caution' },
        { label: 'Antibiotic choice', title: 'Follow syndrome-specific guidance', body: 'Select treatment only after clinical assessment; use current Uganda Clinical Guidelines and local resistance data. The test does not recommend a drug.', tone: 'primary' },
        { label: 'Next clinical action', title: context.stability === 'unstable' ? 'Escalate urgently' : 'Review risk factors and response', body: `${context.stability === 'unstable' ? 'A negative strip must not delay urgent sepsis evaluation, cultures if feasible, or facility protocol.' : 'Reassess if symptoms worsen or fail to improve; consider culture and alternative diagnoses.'} ${contextReview}`.trim(), tone: 'next' },
      ],
    };
  }

  const urgent = context.stability === 'unstable' || context.syndrome === 'sepsis';
  const cards: AdviceCard[] = [
    {
      label: 'Stop · likely futile',
      title: 'Do not rely on ceftriaxone, cefixime, or amoxicillin',
      body: 'These are generally unreliable for confirmed CTX-M ESBL infection. Confirm the infection and review culture/susceptibility; do not broaden treatment from the strip alone.',
      tone: 'stop',
    },
  ];

  if (urgent) {
    cards.push(
      { label: 'First choice · urgent review', title: 'Activate facility sepsis / referral pathway', body: 'Assess urgently, obtain cultures when feasible without delaying care, and follow current UCG and facility severe-infection protocol.', tone: 'primary' },
      { label: 'Reserve caution · clinician decision', title: 'Carbapenem consideration requires senior review', body: 'A Reserve-category option may be considered for severe infection when supported by local guidance and clinical assessment. Check renal function, availability, and susceptibility; never auto-select.', category: 'Reserve', tone: 'caution' },
      { label: 'Next clinical action', title: 'Stabilize, investigate, and reassess', body: 'Do not use a lower-UTI oral option for sepsis. Review pregnancy status and renal function as clinically relevant; de-escalate when microbiology allows.', tone: 'next' },
    );
  } else if (context.syndrome === 'uti') {
    cards.push(
      { label: 'First choice · verify locally', title: 'Check whether this is truly uncomplicated lower UTI', body: 'For stable, uncomplicated lower UTI only, nitrofurantoin (Access) may be an option when current UCG/facility guidance, renal function, pregnancy status, and susceptibility support it. Not for sepsis or upper-tract infection.', category: 'Access', tone: 'primary' },
      { label: 'Alternative · not for systemic illness', title: 'Culture and reassess if complicated or not improving', body: `Upper-tract symptoms, recurrence, or treatment failure need clinician review and may change management. Do not apply a simple-UTI pathway. ${contextReview}`.trim(), tone: 'caution' },
      { label: 'Next clinical action', title: 'Verify pregnancy and renal considerations', body: 'Escalate if fever, flank pain, vomiting, deterioration, or inability to take oral treatment. Follow the current Uganda Clinical Guidelines.', tone: 'next' },
    );
  } else {
    cards.push(
      { label: 'First choice · clinical assessment', title: 'Identify the infection source and severity', body: 'This result alone cannot choose treatment. Follow syndrome-specific UCG and facility guidance; obtain culture and susceptibility where indicated.', tone: 'primary' },
      { label: 'Reserve caution', title: 'No automatic escalation', body: 'Reserve agents require a clear clinical indication and clinician/pharmacist review, with local guidance, renal status, and susceptibility considered.', category: 'Reserve', tone: 'caution' },
      { label: 'Next clinical action', title: 'Review and safety-net', body: 'Reassess for deterioration and consider referral, pregnancy, renal function, and alternative diagnoses.', tone: 'next' },
    );
  }

  return {
    headline: 'CTX-M detected · presumptive ESBL signal',
    summary: 'Interpret with the syndrome and severity. This is decision support only, not a diagnosis or prescription.',
    urgent,
    cards,
  };
}
