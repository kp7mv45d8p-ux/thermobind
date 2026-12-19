import { useState } from 'react';
import { AlertTriangle, Clipboard, ShieldCheck } from 'lucide-react';
import type { ClinicalContext, StripOutcome } from '../data/ucgAwareRules';
import { conditionStewardship } from '../data/conditionStewardship';
import type { AgeGroup, PatientSession } from './PatientIntake';

interface Props {
  patient: PatientSession;
  renalConcern: ClinicalContext['renalConcern'];
  outcome: StripOutcome;
}

interface Regimen {
  drug: string;
  dose: string;
  frequency: string;
  route: string;
  duration: string;
  awareClass: string;
  citation: string;
  note: string;
}

const ageRanges: Record<AgeGroup, { min: number; max: number; unit: string }> = {
  neonate: { min: 0, max: 28, unit: 'days' },
  infant: { min: 1, max: 11, unit: 'months' },
  child: { min: 1, max: 11, unit: 'years' },
  adolescent: { min: 12, max: 17, unit: 'years' },
  adult: { min: 18, max: Number.POSITIVE_INFINITY, unit: 'years' },
};

function isValidAge(patient: PatientSession): boolean {
  if (!patient.ageGroup) return false;
  const age = Number(patient.age);
  const range = ageRanges[patient.ageGroup];
  return patient.age.trim() !== '' && Number.isFinite(age) && age >= range.min && age <= range.max;
}

function positiveWeight(patient: PatientSession): number | undefined {
  const weight = Number(patient.weightKg);
  return patient.weightKg.trim() !== '' && Number.isFinite(weight) && weight > 0 ? weight : undefined;
}

function validGestationalAge(patient: PatientSession): boolean {
  const age = Number(patient.gestationalAgeWeeks);
  return patient.gestationalAgeWeeks.trim() !== '' && Number.isFinite(age) && age > 0 && age <= 45;
}

function getPediatricAlerts(patient: PatientSession): string[] {
  if (patient.ageGroup === 'neonate') {
    return [
      'Neonate safety: do not use ceftriaxone in hyperbilirubinemic/jaundiced neonates or with calcium-containing IV solutions. UCG neonatal sepsis first-line is ampicillin plus gentamicin; cefotaxime use must be confirmed against the neonatal protocol.',
      'Confirm gestational age at birth and postnatal age with the treating team before any neonatal medicine decision.',
      'Nitrofurantoin is blocked in neonates under 1 month because of hemolytic-anemia risk.',
    ];
  }
  if (patient.ageGroup === 'infant') {
    return [
      'Infant safety: block nitrofurantoin under 1 month because of hemolytic-anemia risk. No infant dose is extrapolated from the child regimen; verify an age-specific UCG regimen.',
      'Avoid fluoroquinolones and tetracyclines in pediatric patients unless a specialist confirms a specific indication and current guideline.',
    ];
  }
  if (patient.ageGroup === 'child') {
    return [
      'Child safety: use a verified weight-based regimen only. Avoid fluoroquinolones and tetracyclines unless a specialist confirms a specific indication and current guideline.',
    ];
  }
  return [];
}

function getRegimen(patient: PatientSession, renalConcern: ClinicalContext['renalConcern']): Regimen | null {
  if (!patient.conditionId || patient.conditionId === 'other-infection' || patient.conditionId === 'undetermined') return null;
  const condition = conditionStewardship.find(item => item.id === patient.conditionId);
  if (!condition) return null;

  if (condition.id === 'neonatal-sepsis') {
    if (patient.ageGroup !== 'neonate') {
      return {
        drug: 'Ampicillin + gentamicin (UCG neonatal sepsis first-line)',
        dose: '[VERIFY IN UCG 2023]',
        frequency: '[VERIFY IN UCG 2023]',
        route: 'Intravenous',
        duration: '10 days (UCG 2023 §2.1.7.1)',
        awareClass: condition.awareClass,
        citation: condition.ucgCitation,
        note: 'This neonatal regimen is not applicable to other age groups. No dose is calculated.',
      };
    }
    if (!isValidAge(patient)) {
      return {
        drug: 'Ampicillin + gentamicin',
        dose: '[VERIFY IN UCG 2023]',
        frequency: 'Every 6 hours (ampicillin) + every 24 hours (gentamicin)',
        route: 'Intravenous',
        duration: '10 days',
        awareClass: condition.awareClass,
        citation: condition.ucgCitation,
        note: 'Enter a postnatal age from 0 to 28 days to continue. Confirm age and regimen with the neonatal team.',
      };
    }
    if (!patient.neonatalAgeConfirmed || !validGestationalAge(patient) || !positiveWeight(patient)) {
      return {
        drug: 'Ampicillin + gentamicin (UCG neonatal sepsis first-line)',
        dose: '[VERIFY IN UCG 2023]',
        frequency: 'Every 6 hours (ampicillin) + every 24 hours (gentamicin)',
        route: 'Intravenous',
        duration: '10 days',
        awareClass: condition.awareClass,
        citation: condition.ucgCitation,
        note: 'Enter weight and gestational age, then confirm gestational and postnatal age with the treating team. No numeric dose is shown until confirmed.',
      };
    }
    const weight = positiveWeight(patient)!;
    return {
      drug: 'Ampicillin + gentamicin (UCG neonatal sepsis first-line)',
      dose: `Ampicillin: 50 mg/kg/dose = ${(weight * 50).toFixed(2)} mg/dose; gentamicin: 5 mg/kg/dose = ${(weight * 5).toFixed(2)} mg/dose. UCG does not state dose caps in this section; [VERIFY IN UCG 2023].`,
      frequency: 'Ampicillin every 6 hours (200 mg/kg/day); gentamicin every 24 hours (5 mg/kg/day)',
      route: 'Intravenous',
      duration: '10 days',
      awareClass: condition.awareClass,
      citation: condition.ucgCitation,
      note: 'Calculated from UCG §2.1.7.1, p. 117. Neonatal renal function, gestational age, monitoring, and local neonatal protocol require clinician/pharmacist verification.',
    };
  }

  if (condition.id !== 'uti-uncomplicated') {
    return {
      drug: condition.immediateAlternative.drug,
      dose: '[VERIFY IN UCG 2023]',
      frequency: '[VERIFY IN UCG 2023]',
      route: condition.immediateAlternative.route,
      duration: condition.immediateAlternative.typicalDuration,
      awareClass: condition.awareClass,
      citation: condition.ucgCitation,
      note: 'Reference alternative from the selected stewardship card only; not an individualized recommendation. Verify patient-specific dose and frequency in UCG 2023 and facility guidance.',
    };
  }

  const base = {
    drug: 'Nitrofurantoin (WHO AWaRe Access)',
    route: 'Oral',
    awareClass: condition.awareClass,
    citation: condition.ucgCitation,
  };
  const blocked = (note: string): Regimen => ({
    ...base,
    dose: 'Not calculated',
    frequency: 'Not selected',
    duration: 'Not selected',
    note,
  });

  if (!isValidAge(patient)) {
    return blocked('Enter a numeric age that falls within the selected age group before calculating.');
  }
  if (patient.ageGroup === 'neonate') {
    if (!patient.neonatalAgeConfirmed || !validGestationalAge(patient)) {
      return blocked('Nitrofurantoin is blocked under 1 month. Confirm gestational and postnatal age with the treating team.');
    }
    return blocked('Nitrofurantoin is blocked in neonates under 1 month because of hemolytic-anemia risk.');
  }
  if (patient.ageGroup === 'infant') {
    return blocked('No infant-specific cystitis dose is confirmed in the cited UCG regimen. Do not extrapolate the child dose; [VERIFY IN UCG 2023].');
  }
  if (patient.pregnancyStatus === 'unknown') return blocked('Confirm pregnancy/lactation status before applying a UCG cystitis regimen.');
  if (patient.pregnancyStatus === 'lactating') return blocked('Lactation-specific suitability is not confirmed by the cited UCG regimen; [VERIFY IN UCG 2023].');
  if (patient.pregnancyStatus === 'pregnant' && patient.pregnancyTrimester !== 'second') {
    return blocked(patient.pregnancyTrimester === 'third'
      ? 'Third trimester: UCG advises avoiding nitrofurantoin at term. Do not auto-select it; use clinician-led pregnancy-specific guidance.'
      : patient.pregnancyTrimester === 'first'
        ? 'UCG pregnancy guidance advises avoiding nitrofurantoin in the first trimester. Follow the pregnancy-specific UCG pathway.'
        : 'Enter the pregnancy trimester before selecting a pregnancy-specific UCG regimen.');
  }
  if (patient.sex !== 'female') {
    return blocked('The cited uncomplicated cystitis regimen is for non-pregnant women. Confirm the diagnosis and use the appropriate sex-specific UCG pathway.');
  }
  if (renalConcern !== 'no') {
    return blocked(renalConcern === 'yes'
      ? 'Renal concern recorded: UCG lists nitrofurantoin among medicines to avoid in renal failure. Do not select it without clinician review.'
      : 'Renal status is not assessed. Confirm renal function before selecting nitrofurantoin.');
  }

  if (patient.ageGroup === 'child') {
    const weight = positiveWeight(patient);
    if (!weight) return blocked('Enter a positive patient weight in kg before displaying a pediatric dose.');
    if (patient.pregnancyStatus === 'pregnant') return blocked('Use the pregnancy-specific UCG pathway; do not apply the child regimen.');
    const dailyDose = weight * 3;
    const singleDose = dailyDose / 4;
    return {
      ...base,
      dose: `3 mg/kg/day ÷ 4 doses = 0.75 mg/kg/dose; ${dailyDose.toFixed(2)} mg/day total and ${singleDose.toFixed(2)} mg per dose at ${weight} kg. Maximum single/daily dose caps are not stated in the cited section; [VERIFY IN UCG 2023].`,
      frequency: 'Every 6 hours (4 doses/day)',
      duration: '7 days',
      note: 'Calculated from UCG 2023 §7.2.1, p. 459. Confirm formulation, rounding, maximum dose, renal suitability, and indication before prescribing.',
    };
  }

  if (patient.ageGroup === 'adult') {
    if (patient.pregnancyStatus === 'pregnant') {
      return {
        ...base,
        dose: '100 mg per dose',
        frequency: 'Twice daily',
        duration: '5 days',
        note: 'UCG 2023 §16.2.6, p. 713. The guideline says avoid in the first trimester and at term; this interface blocks those selections and requires clinician review.',
      };
    }
    return {
      ...base,
      dose: '100 mg per dose',
      frequency: 'Every 6 hours',
      duration: '5–7 days',
      note: 'UCG 2023 §7.2.1, p. 459; the cited regimen is for uncomplicated cystitis in non-pregnant women.',
    };
  }

  return blocked('The cited UCG regimen does not verify dosing for this age group; [VERIFY IN UCG 2023].');
}

function ageSummary(patient: PatientSession): string {
  if (!patient.ageGroup || !patient.age.trim()) return 'Not entered';
  return `${patient.age} ${ageRanges[patient.ageGroup].unit} (${patient.ageGroup})`;
}

function stripSummary(outcome: StripOutcome): string {
  if (outcome === 'positive') return 'Control + Test: CTX-M detected (presumptive ESBL signal; not a diagnosis or susceptibility profile)';
  if (outcome === 'negative') return 'Control only: CTX-M not detected (does not rule out other resistance)';
  if (outcome === 'invalid') return 'Invalid / no control: repeat test; do not interpret';
  return 'Unread';
}

export default function ClinicalDosingHandoff({ patient, renalConcern, outcome }: Props) {
  const [verifiedSnapshot, setVerifiedSnapshot] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const condition = conditionStewardship.find(item => item.id === patient.conditionId);
  const regimen = getRegimen(patient, renalConcern);
  const alerts = getPediatricAlerts(patient);
  const snapshot = JSON.stringify({ patient, renalConcern, outcome, regimen });
  const verified = verifiedSnapshot === snapshot;

  async function copyNote() {
    if (!verified || !regimen) return;
    const note = [
      'THERMOBIND · CLINICAL STEWARDSHIP HANDOFF',
      `Patient ID/Label: ${patient.patientId || patient.name || 'Not entered'}`,
      `Age/Sex/Weight: ${ageSummary(patient)} / ${patient.sex || 'Not entered'} / ${patient.weightKg ? `${patient.weightKg} kg` : 'Not entered'}`,
      `Pregnancy/Lactation: ${patient.pregnancyStatus}${patient.pregnancyStatus === 'pregnant' ? `, ${patient.pregnancyTrimester} trimester` : ''}`,
      `Condition: ${condition?.name ?? (patient.conditionId || 'Not selected')}`,
      `Prior medications: ${patient.previousMedications || 'None entered'}`,
      `Current medications: ${patient.currentMedications || 'None entered'}`,
      `Allergies: ${patient.allergies || 'None entered'}`,
      `BIOVANTIQ CTX-M ESBL Strip Result: ${stripSummary(outcome)}`,
      `Recommended regimen / WHO AWaRe: ${regimen.drug} | Dose: ${regimen.dose} | Frequency: ${regimen.frequency} | Route: ${regimen.route} | Duration: ${regimen.duration} | ${regimen.awareClass}`,
      `UCG source: ${regimen.citation}`,
      `Regimen note: ${regimen.note}`,
      `Pediatric / safety alerts: ${alerts.length ? alerts.join(' ') : 'None triggered by selected age group. Confirm patient-specific contraindications.'}`,
      `Verification stamp: Licensed clinician/pharmacist verification against UCG 2023 attested before prescribing · ${new Date().toLocaleString()}`,
      'Privacy: copied from volatile page memory; THERMOBIND does not save or transmit this note.',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(note);
      setCopyStatus('Clinical stewardship note copied.');
    } catch (error) {
      setCopyStatus(error instanceof Error ? `Clipboard copy failed: ${error.message}` : 'Clipboard copy failed. Check browser clipboard permissions.');
    }
  }

  return (
    <section className="panel dosing-handoff" aria-live="polite">
      <div className="section-heading">
        <div><p className="eyebrow">PATIENT-LINKED · UCG 2023 / WHO AWaRe</p><h2>Dosing & clinical verification</h2></div>
        <ShieldCheck size={23} className="heading-icon" />
      </div>
      <p className="panel-intro">Reference decision support only. No patient information is stored or transmitted by this page.</p>

      {alerts.map(alert => (
        <div className="clinical-alert" role="alert" key={alert}>
          <AlertTriangle size={18} /><p>{alert}</p>
        </div>
      ))}

      {!condition && <div className="regimen-card"><strong>No condition selected</strong><p>Select a diagnosis in Patient Intake or from a stewardship card to display its UCG / AWaRe reference.</p></div>}
      {regimen && (
        <div className="regimen-card">
          <div className="regimen-heading">
            <div><span className="condition-group">{condition?.name}</span><h3>{regimen.drug}</h3></div>
            <span className={`aware-tag ${regimen.awareClass.toLowerCase()}`}>{regimen.awareClass}</span>
          </div>
          <dl className="regimen-details">
            <div><dt>Dose</dt><dd>{regimen.dose}</dd></div>
            <div><dt>Frequency</dt><dd>{regimen.frequency}</dd></div>
            <div><dt>Route</dt><dd>{regimen.route}</dd></div>
            <div><dt>Duration</dt><dd>{regimen.duration}</dd></div>
          </dl>
          <p className="regimen-note">{regimen.note}</p>
          <p className="regimen-citation"><strong>UCG reference:</strong> {regimen.citation}</p>
        </div>
      )}

      <div className="verification-handoff">
        <div className="verification-banner">
          <ShieldCheck size={19} />
          <p><strong>Mandatory clinical verification</strong><br />Verify indication, allergy, dose, renal function, formulation, and local susceptibility guidance before prescribing.</p>
        </div>
        <label className="verification-checkbox">
          <input
            type="checkbox"
            checked={verified}
            onChange={event => {
              setVerifiedSnapshot(event.target.checked ? snapshot : '');
              setCopyStatus('');
            }}
          />
          <span>Verified by a licensed clinician or pharmacist against UCG 2023 prior to prescribing</span>
        </label>
        <button className="button button-dark copy-note-button" type="button" disabled={!verified || !regimen} onClick={() => void copyNote()}>
          <Clipboard size={16} /> Copy Clinical Stewardship Note
        </button>
        {copyStatus && <p className="copy-status" role="status">{copyStatus}</p>}
      </div>
    </section>
  );
}
