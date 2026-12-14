import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { referenceEntries, type AwareCategory } from '../data/ucgAwareRules';

const filters: Array<'All' | AwareCategory> = ['All', 'Access', 'Watch', 'Reserve', 'Guidance'];

export default function UcgReference() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const visible = useMemo(() => referenceEntries.filter(entry => {
    const matchesFilter = filter === 'All' || entry.category === filter;
    const haystack = `${entry.title} ${entry.tags.join(' ')} ${entry.text}`.toLowerCase();
    return matchesFilter && haystack.includes(query.trim().toLowerCase());
  }), [filter, query]);

  return (
    <section className="panel reference-panel">
      <div className="section-heading">
        <div><p className="eyebrow">FIELD GUIDE / LOCAL REFERENCE</p><h2>UCG & AWaRe notes</h2></div>
        <BookOpen size={22} className="heading-icon" />
      </div>
      <p className="panel-intro">Short, offline reference notes. These are not a full Uganda Clinical Guidelines reproduction.</p>
      <label className="search-box"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search CTX-M, UTI, pregnancy…" aria-label="Search reference notes" /></label>
      <div className="filter-row" role="group" aria-label="Filter by WHO AWaRe category">
        {filters.map(item => <button key={item} className={`filter-chip ${filter === item ? 'active' : ''}`} onClick={() => setFilter(item)}>{item}</button>)}
      </div>
      <div className="reference-list">
        {visible.map(entry => (
          <article className="reference-item" key={entry.id}>
            <div className="reference-meta"><span className={`aware-tag ${entry.category.toLowerCase()}`}>{entry.category}</span><span className="source-type">{entry.sourceType}</span></div>
            <h3>{entry.title}</h3><p>{entry.text}</p>
          </article>
        ))}
        {visible.length === 0 && <p className="empty-search">No matching notes. Try a broader search.</p>}
      </div>
      <div className="reference-footnote"><strong>Currency matters.</strong> Verify the latest UCG and facility antimicrobial policy before clinical use. This prototype is not a dosing reference.</div>
    </section>
  );
}
