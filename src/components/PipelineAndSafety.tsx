import { Dna, FlaskConical, Microscope, ShieldCheck, TestTube2 } from 'lucide-react';

const stages = [
  { icon: Dna, title: 'AI binder design', caption: 'Heat-stable candidates' },
  { icon: FlaskConical, title: 'Yeast production', caption: 'BIOVANTIQ platform' },
  { icon: TestTube2, title: 'Nitrocellulose strip', caption: 'CTX-M line readout' },
  { icon: Microscope, title: 'THERMOBIND', caption: 'Human-led interpretation' },
];

export default function PipelineAndSafety() {
  return (
    <div className="safety-layout">
      <section className="panel pipeline-panel">
        <div className="section-heading"><div><p className="eyebrow">BIOVANTIQ / FROM DESIGN TO DECISION SUPPORT</p><h2>Built for a field workflow</h2></div><span className="prototype-stamp">PROTOTYPE</span></div>
        <p className="panel-intro">A heat-stable protein binder concept, produced in yeast, read on a paper-based lateral-flow strip—connected to practical, clinician-led stewardship support.</p>
        <div className="pipeline">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            return <div className="pipeline-stage" key={stage.title}><span className="stage-number">0{index + 1}</span><span className="stage-icon"><Icon size={21} /></span><strong>{stage.title}</strong><small>{stage.caption}</small></div>;
          })}
        </div>
        <div className="pipeline-note"><span>↳</span> The strip signal is not a standalone diagnosis; interpretation depends on symptoms, severity, and confirmatory testing.</div>
      </section>
      <section className="panel guardrails-panel">
        <div className="section-heading"><div><p className="eyebrow">SAFETY BY DESIGN</p><h2>Hard boundaries</h2></div><ShieldCheck size={22} className="heading-icon" /></div>
        <div className="guardrail-list">
          <article><span>01</span><div><h3>Patient details are session-only</h3><p>Intake details, including identifiers and free-text notes, stay in volatile page memory and are not saved to browser storage or sent to a server.</p></div></article>
          <article><span>02</span><div><h3>Not autonomous prescribing</h3><p>No drug or dose is prescribed. Every result requires clinician/pharmacist verification against current UCG and local policy.</p></div></article>
          <article><span>03</span><div><h3>Prototype, not validated assay</h3><p>THERMOBIND is a concept demonstration. No claim is made about clinical performance or regulatory approval of a binder or strip.</p></div></article>
          <article><span>04</span><div><h3>Offline, local-first</h3><p>Core interface and reference notes are cached on device. Patient details, context selections, and uploaded image previews are held in page memory only.</p></div></article>
        </div>
        <div className="disclaimer"><strong><ShieldCheck size={15} /> Clinical safety notice</strong><p>For educational and prototype decision support only. Follow current Uganda Clinical Guidelines, facility protocol, antimicrobial susceptibility results, and professional judgment. Seek urgent care for deterioration.</p></div>
      </section>
    </div>
  );
}
