import { AlertTriangle, ArrowUpRight, BadgeCheck, CircleStop, ClipboardCheck, ShieldAlert } from 'lucide-react';
import type { ClinicalContext, StripOutcome } from '../data/ucgAwareRules';
import { getStewardshipAdvice } from '../data/ucgAwareRules';

interface Props {
  outcome: StripOutcome;
  context: ClinicalContext;
}

const icons = {
  stop: CircleStop,
  primary: BadgeCheck,
  caution: ShieldAlert,
  next: ArrowUpRight,
};

export default function StewardshipResult({ outcome, context }: Props) {
  const advice = getStewardshipAdvice(outcome, context);

  return (
    <section className="result-section" aria-live="polite">
      <div className={`result-banner ${advice.urgent ? 'urgent' : outcome === 'positive' ? 'positive' : outcome === 'negative' ? 'negative' : 'neutral'}`}>
        <div className="result-icon">{advice.urgent ? <AlertTriangle size={22} /> : <ClipboardCheck size={22} />}</div>
        <div><p className="eyebrow">INTERPRETATION · NOT A DIAGNOSIS</p><h2>{advice.headline}</h2><p>{advice.summary}</p></div>
        <span className="result-status">{advice.urgent ? 'ACT NOW' : 'CLINICIAN REVIEW'}</span>
      </div>
      <div className="advice-grid">
        {advice.cards.map(card => {
          const Icon = icons[card.tone];
          return (
            <article key={card.label} className={`advice-card ${card.tone}`}>
              <div className="advice-card-top"><Icon size={17} /><span>{card.label}</span>{card.category && <b className={`aware-tag ${card.category.toLowerCase()}`}>{card.category}</b>}</div>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </article>
          );
        })}
      </div>
      <div className="signoff-bar"><div><span className="signoff-icon"><ClipboardCheck size={17} /></span><span><strong>Before any treatment decision</strong><small>Confirm with a qualified clinician or pharmacist against current UCG, facility policy, and susceptibility results.</small></span></div><span className="signoff-required">SIGN-OFF REQUIRED</span></div>
    </section>
  );
}
