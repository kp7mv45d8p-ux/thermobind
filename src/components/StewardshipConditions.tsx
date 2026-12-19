import { useMemo, useState } from 'react';
import { ClipboardCheck, Search } from 'lucide-react';
import {
  conditionStewardship,
  type AwareClass,
  type ConditionId,
} from '../data/conditionStewardship';

type Filter = 'ALL' | AwareClass;
const filters: Filter[] = ['ALL', 'ACCESS', 'WATCH', 'RESERVE'];

interface Props {
  selectedCondition: string;
  onConditionSelect: (condition: ConditionId) => void;
}

export default function StewardshipConditions({ selectedCondition, onConditionSelect }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');
  const selected = conditionStewardship.find(condition => condition.id === selectedCondition);
  const visibleConditions = useMemo(() => conditionStewardship.filter(condition => {
    const matchesFilter = filter === 'ALL' || condition.awareClass === filter;
    const searchable = [
      condition.name,
      condition.group,
      condition.awareClass,
      condition.ceftriaxoneRole,
      condition.immediateAlternative.drug,
      condition.ucgCitation,
      ...Object.values(condition.keyPrecautions),
    ].join(' ').toLowerCase();
    return matchesFilter && searchable.includes(query.trim().toLowerCase());
  }), [filter, query]);

  return (
    <section className="panel stewardship-panel">
      <div className="section-heading">
        <div><p className="eyebrow">UCG 2023 / WHO AWaRe · HUMAN REVIEW REQUIRED</p><h2>Condition stewardship</h2></div>
        <ClipboardCheck size={22} className="heading-icon" />
      </div>
      <p className="panel-intro">
        Search and filter condition cards. The selected condition follows the Condition / Diagnosis field in Step 1.
        Alternatives and durations are reference summaries, not individualized prescriptions.
      </p>
      <div className="selected-condition-note">
        <strong>Selected in Step 1:</strong> {selected?.name ?? 'No listed condition selected'}
      </div>
      <label className="search-box">
        <Search size={17} />
        <input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search conditions, alternatives, precautions…"
          aria-label="Search stewardship conditions"
        />
      </label>
      <div className="filter-row" role="group" aria-label="Filter by WHO AWaRe category">
        {filters.map(item => (
          <button
            key={item}
            className={`filter-chip ${filter === item ? 'active' : ''}`}
            onClick={() => setFilter(item)}
            aria-pressed={filter === item}
          >
            {item === 'ALL' ? 'All' : item}
          </button>
        ))}
      </div>
      <div className="condition-card-list">
        {visibleConditions.map(condition => (
          <article
            className={`condition-card ${condition.id === selectedCondition ? 'selected' : ''}`}
            key={condition.id}
          >
            <div className="condition-card-heading">
              <div><span className="condition-group">{condition.group}</span><h3>{condition.name}</h3></div>
              <span className={`aware-tag ${condition.awareClass.toLowerCase()}`}>{condition.awareClass}</span>
            </div>
            <div className="condition-detail">
              <strong>CEFTRIAXONE ROLE / CTX-M</strong>
              <p>{condition.ceftriaxoneRole}</p>
            </div>
            <div className="condition-detail alternative-detail">
              <strong>IMMEDIATE NON-CEFTRIAXONE ALTERNATIVE</strong>
              <p><b>{condition.immediateAlternative.drug}</b></p>
              <p>{condition.immediateAlternative.route} · {condition.immediateAlternative.typicalDuration}</p>
            </div>
            <div className="condition-detail">
              <strong>KEY PRECAUTIONS</strong>
              <ul>
                <li><b>Pregnancy:</b> {condition.keyPrecautions.pregnancy}</li>
                <li><b>Renal:</b> {condition.keyPrecautions.renal}</li>
                <li><b>ESBL:</b> {condition.keyPrecautions.esbl}</li>
              </ul>
            </div>
            <div className="condition-card-footer">
              <span><b>UCG citation:</b> {condition.ucgCitation}</span>
              <button
                type="button"
                className="condition-select-button"
                onClick={() => onConditionSelect(condition.id)}
                aria-pressed={condition.id === selectedCondition}
              >
                {condition.id === selectedCondition ? 'Selected in Step 1' : 'Select for Step 1'}
              </button>
            </div>
          </article>
        ))}
        {visibleConditions.length === 0 && <p className="empty-search">No matching conditions. Try a broader search.</p>}
      </div>
      <div className="reference-footnote">
        <strong>Clinical safety:</strong> UCG references were checked against the repository’s Uganda Clinical Guidelines 2023 PDF.
        Verify current national/facility guidance and culture/susceptibility before treatment. A BIOVANTIQ CTX-M strip is a
        presumptive resistance signal only; it does not diagnose infection or provide a susceptibility profile.
      </div>
    </section>
  );
}
