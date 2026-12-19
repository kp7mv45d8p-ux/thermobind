import { Eraser } from 'lucide-react';
import { conditionStewardship, type ConditionId } from '../data/conditionStewardship';

export type AgeGroup = 'neonate' | 'infant' | 'child' | 'adolescent' | 'adult';
export type PatientSex = 'female' | 'male' | 'other';
export type PregnancyStatus = 'unknown' | 'not-pregnant' | 'pregnant' | 'lactating';
export type PregnancyTrimester = 'unknown' | 'first' | 'second' | 'third';
type PatientCondition = ConditionId | '' | 'other-infection' | 'undetermined';

export interface PatientSession {
  name: string;
  patientId: string;
  ageGroup: AgeGroup | '';
  age: string;
  weightKg: string;
  sex: PatientSex | '';
  pregnancyStatus: PregnancyStatus;
  pregnancyTrimester: PregnancyTrimester;
  gestationalAgeWeeks: string;
  neonatalAgeConfirmed: boolean;
  conditionId: PatientCondition;
  previousMedications: string;
  currentMedications: string;
  allergies: string;
}

export const initialPatientSession: PatientSession = {
  name: '',
  patientId: '',
  ageGroup: '',
  age: '',
  weightKg: '',
  sex: '',
  pregnancyStatus: 'unknown',
  pregnancyTrimester: 'unknown',
  gestationalAgeWeeks: '',
  neonatalAgeConfirmed: false,
  conditionId: '',
  previousMedications: '',
  currentMedications: '',
  allergies: '',
};

interface Props {
  value: PatientSession;
  onChange: (value: PatientSession) => void;
  onClear: () => void;
}

const ageGroups: Array<{ value: AgeGroup; label: string; unit: string }> = [
  { value: 'neonate', label: 'Neonate 0-28d', unit: 'days' },
  { value: 'infant', label: 'Infant 1-11m', unit: 'months' },
  { value: 'child', label: 'Child 1-11y', unit: 'years' },
  { value: 'adolescent', label: 'Adolescent 12-17y', unit: 'years' },
  { value: 'adult', label: 'Adult >=18y', unit: 'years' },
];

export default function PatientIntake({ value, onChange, onClear }: Props) {
  const update = <K extends keyof PatientSession>(key: K, nextValue: PatientSession[K]) => {
    onChange({ ...value, [key]: nextValue });
  };
  const ageUnit = ageGroups.find(group => group.value === value.ageGroup)?.unit;

  return (
    <section className="panel patient-intake">
      <div className="section-heading">
        <div><p className="eyebrow">PATIENT SESSION</p><h2>Patient intake</h2></div>
        <button className="button button-outline clear-session-button" type="button" onClick={onClear}>
          <Eraser size={15} /> Clear Patient Session
        </button>
      </div>
      <p className="panel-intro">Details stay in this page's memory only; they are not saved to browser storage.</p>

      <div className="patient-fields">
        <label className="field-label">Patient Name
          <input value={value.name} onChange={event => update('name', event.target.value)} autoComplete="off" />
        </label>
        <label className="field-label">Patient Number/ID
          <input value={value.patientId} onChange={event => update('patientId', event.target.value)} autoComplete="off" />
        </label>
        <label className="field-label">Age Group
          <select value={value.ageGroup} onChange={event => update('ageGroup', event.target.value as AgeGroup | '')}>
            <option value="">Select age group</option>
            {ageGroups.map(group => <option key={group.value} value={group.value}>{group.label}</option>)}
          </select>
        </label>
        <label className="field-label">Age{ageUnit ? ` (${ageUnit})` : ''}
          <input type="number" min="0" step="any" value={value.age} onChange={event => update('age', event.target.value)} />
        </label>
        {value.ageGroup === 'neonate' && <>
          <label className="field-label">Gestational age at birth (weeks)
            <input type="number" min="1" max="45" step="any" value={value.gestationalAgeWeeks} onChange={event => update('gestationalAgeWeeks', event.target.value)} />
          </label>
          <label className="field-label neonatal-confirmation">
            <input
              type="checkbox"
              checked={value.neonatalAgeConfirmed}
              onChange={event => update('neonatalAgeConfirmed', event.target.checked)}
            />
            <span>Gestational and postnatal age confirmed with the treating team</span>
          </label>
        </>}
        <label className="field-label">Weight (kg)
          <input type="number" min="0" step="any" value={value.weightKg} onChange={event => update('weightKg', event.target.value)} />
        </label>
        <label className="field-label">Sex
          <select value={value.sex} onChange={event => update('sex', event.target.value as PatientSex | '')}>
            <option value="">Select sex</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="field-label">Condition / Diagnosis
          <select value={value.conditionId} onChange={event => update('conditionId', event.target.value as PatientCondition)}>
            <option value="">Select condition / diagnosis</option>
            {conditionStewardship.map(condition => (
              <option key={condition.id} value={condition.id}>{condition.name}</option>
            ))}
            <option value="other-infection">Other infection</option>
            <option value="undetermined">Not yet determined</option>
          </select>
        </label>
        <label className="field-label">Pregnancy / Lactation
          <select
            value={value.pregnancyStatus}
            onChange={event => update('pregnancyStatus', event.target.value as PregnancyStatus)}
          >
            <option value="unknown">Not assessed</option>
            <option value="not-pregnant">Not pregnant / not lactating</option>
            <option value="pregnant">Pregnant</option>
            <option value="lactating">Lactating</option>
          </select>
        </label>
        {value.pregnancyStatus === 'pregnant' && <label className="field-label">Pregnancy trimester
          <select
            value={value.pregnancyTrimester}
            onChange={event => update('pregnancyTrimester', event.target.value as PregnancyTrimester)}
          >
            <option value="unknown">Not assessed</option>
            <option value="first">First</option>
            <option value="second">Second</option>
            <option value="third">Third</option>
          </select>
        </label>}
        <label className="field-label">Previous Medications
          <textarea value={value.previousMedications} onChange={event => update('previousMedications', event.target.value)} rows={2} />
        </label>
        <label className="field-label">Current Medications
          <textarea value={value.currentMedications} onChange={event => update('currentMedications', event.target.value)} rows={2} />
        </label>
        <label className="field-label">Allergies
          <textarea value={value.allergies} onChange={event => update('allergies', event.target.value)} rows={2} />
        </label>
      </div>
      <div className="local-only-note"><span className="lock-mark">⌑</span><span><strong>Session only</strong><br />Patient details are held in volatile page memory and clear when you clear the session, refresh, or close the page.</span></div>
    </section>
  );
}
