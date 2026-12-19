import { useEffect, useState } from 'react';
import { Activity, BookOpen, Check, Menu, Wifi, WifiOff } from 'lucide-react';
import StripScanner from './components/StripScanner';
import StewardshipResult from './components/StewardshipResult';
import UcgReference from './components/UcgReference';
import PipelineAndSafety from './components/PipelineAndSafety';
import PatientIntake, { initialPatientSession, type PatientSession } from './components/PatientIntake';
import ClinicalDosingHandoff from './components/ClinicalDosingHandoff';
import StewardshipConditions from './components/StewardshipConditions';
import type { ClinicalContext, StripOutcome } from './data/ucgAwareRules';
import type { ConditionId } from './data/conditionStewardship';

type Tab = 'read' | 'stewardship' | 'reference' | 'about';

const initialContext: ClinicalContext = { syndrome: 'uti', stability: 'stable', pregnancy: 'unknown', renalConcern: 'unknown' };

export default function App() {
  const [tab, setTab] = useState<Tab>('read');
  const [outcome, setOutcome] = useState<StripOutcome>('unread');
  const [context, setContext] = useState<ClinicalContext>(initialContext);
  const [patientSession, setPatientSession] = useState<PatientSession>(initialPatientSession);
  const [sessionKey, setSessionKey] = useState(0);
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);

  useEffect(() => {
    const updateConnection = () => setOnline(navigator.onLine);
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    return () => {
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
    };
  }, []);

  function reset() {
    setOutcome('unread');
    setContext(initialContext);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function clearPatientSession() {
    setPatientSession(initialPatientSession);
    setOutcome('unread');
    setContext(initialContext);
    setSessionKey(key => key + 1);
  }

  function handlePatientChange(nextPatient: PatientSession) {
    setPatientSession(nextPatient);
    setContext(previous => ({
      ...previous,
      pregnancy: nextPatient.pregnancyStatus === 'unknown'
        ? 'unknown'
        : nextPatient.pregnancyStatus === 'not-pregnant' ? 'no' : 'yes',
    }));
  }

  function handleContextChange(nextContext: ClinicalContext) {
    setContext(nextContext);
    if (nextContext.pregnancy !== context.pregnancy) {
      setPatientSession(previous => ({
        ...previous,
        pregnancyStatus: nextContext.pregnancy === 'unknown'
          ? 'unknown'
          : nextContext.pregnancy === 'no' ? 'not-pregnant' : 'pregnant',
        pregnancyTrimester: nextContext.pregnancy === 'yes' ? previous.pregnancyTrimester : 'unknown',
      }));
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={event => { event.preventDefault(); setTab('read'); }} aria-label="THERMOBIND home">
          <span className="brand-mark"><Activity size={21} strokeWidth={2.2} /></span>
          <span><strong>THERMO<span>BIND</span></strong><small>BIOVANTIQ · FIELD DECISION SUPPORT</small></span>
        </a>
        <div className="topbar-right">
          <span className={`connection ${online ? 'online' : ''}`}><i />{online ? <><Wifi size={14} /> Offline-ready</> : <><WifiOff size={14} /> Offline mode</>}</span>
          <button className="reset-button" onClick={reset}><Menu size={15} /> New read</button>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy"><span className="hero-kicker"><span /> ANTIMICROBIAL STEWARDSHIP · UGANDA CONTEXT</span><h1>Resistance,<br /><em>read clearly.</em></h1><p>Interpret the strip. Consider the clinical picture.<br className="desktop-break" /> Make the next decision with a human in the loop.</p></div>
          <div className="hero-side"><span className="hero-index">FIELD NOTE / 01</span><span className="hero-stat">CTX-M</span><span className="hero-sub">ESBL resistance marker</span><div className="hero-rule" /><span className="hero-sub">Lateral-flow · nitrocellulose</span></div>
        </section>
        <nav className="tabs" aria-label="Main navigation">
          <button onClick={() => setTab('read')} className={tab === 'read' ? 'active' : ''}><Activity size={16} /> Read & interpret</button>
          <button onClick={() => setTab('stewardship')} className={tab === 'stewardship' ? 'active' : ''}><Check size={16} /> Stewardship</button>
          <button onClick={() => setTab('reference')} className={tab === 'reference' ? 'active' : ''}><BookOpen size={16} /> UCG / AWaRe guide</button>
          <button onClick={() => setTab('about')} className={tab === 'about' ? 'active' : ''}><Check size={16} /> Pipeline & safety</button>
        </nav>
        {tab === 'read' && <>
          <PatientIntake value={patientSession} onChange={handlePatientChange} onClear={clearPatientSession} />
          <ClinicalDosingHandoff patient={patientSession} renalConcern={context.renalConcern} outcome={outcome} />
          <StripScanner key={sessionKey} outcome={outcome} onOutcomeChange={setOutcome} context={context} onContextChange={handleContextChange} />
          <StewardshipResult outcome={outcome} context={context} />
        </>}
        {tab === 'stewardship' && (
          <StewardshipConditions
            selectedCondition={patientSession.conditionId}
            onConditionSelect={(condition: ConditionId) => setPatientSession(session => ({ ...session, conditionId: condition }))}
          />
        )}
        {tab === 'reference' && <UcgReference />}
        {tab === 'about' && <PipelineAndSafety />}
      </main>
      <footer className="footer"><span>THERMOBIND <i>×</i> BIOVANTIQ</span><span>Prototype decision support · Not a medical device</span><span>LOCAL FIRST <b>·</b> SESSION ONLY</span></footer>
      <div className="mobile-bottom-space" />
    </div>
  );
}
