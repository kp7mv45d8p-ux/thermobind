import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Camera, Check, ImagePlus, ScanLine, Sun } from 'lucide-react';
import { Camera as NativeCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import type { ClinicalContext, StripOutcome } from '../data/ucgAwareRules';
import { presets } from '../data/ucgAwareRules';
import { inspectStripImage, simulateStrip, type ImageCheck } from '../utils/stripAnalyzer';

interface Props {
  outcome: StripOutcome;
  onOutcomeChange: (outcome: StripOutcome) => void;
  context: ClinicalContext;
  onContextChange: (context: ClinicalContext) => void;
}

const outcomeOptions: Array<{ value: StripOutcome; title: string; detail: string }> = [
  { value: 'positive', title: 'Control + Test', detail: 'CTX-M detected' },
  { value: 'negative', title: 'Control only', detail: 'CTX-M not detected' },
  { value: 'invalid', title: 'No control', detail: 'Invalid · repeat' },
];

export default function StripScanner({ outcome, onOutcomeChange, context, onContextChange }: Props) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageCheck, setImageCheck] = useState<ImageCheck | null>(null);
  const [imageError, setImageError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  async function handleImage(file?: File) {
    if (!file) return;
    setImageError('');
    setImageCheck(null);
    setBusy(true);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
    try {
      setImageCheck(await inspectStripImage(file));
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'Could not inspect this image.');
    } finally {
      setBusy(false);
    }
  }

  async function capturePhoto() {
    if (!Capacitor.isNativePlatform()) {
      cameraRef.current?.click();
      return;
    }

    try {
      const photo = await NativeCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });
      if (!photo.webPath) throw new Error('The camera did not return an image.');
      const response = await fetch(photo.webPath);
      if (!response.ok) throw new Error('Could not read the captured image.');
      const image = await response.blob();
      await handleImage(new File([image], `thermobind-strip.${photo.format || 'jpg'}`, {
        type: image.type || `image/${photo.format || 'jpeg'}`,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not capture an image.';
      if (!/cancel/i.test(message)) setImageError(message);
    }
  }

  const updateContext = <K extends keyof ClinicalContext>(key: K, value: ClinicalContext[K]) => {
    onContextChange({ ...context, [key]: value });
  };

  return (
    <div className="scanner-layout">
      <section className="panel scanner-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / STRIP READER</p>
            <h2>Read the lines</h2>
          </div>
          <span className="privacy-chip"><span /> On this device</span>
        </div>

        <div className="strip-stage" aria-label="Lateral flow cassette alignment guide">
          {imageUrl ? (
            <img className="captured-image" src={imageUrl} alt="Selected strip photo for visual review" />
          ) : (
            <div className="cassette">
              <span className="cassette-label">CTX-M · LATERAL FLOW</span>
              <span className="well" />
              <span className={`test-line ${outcome === 'positive' ? 'visible' : ''}`} />
              <span className={`control-line ${outcome === 'positive' || outcome === 'negative' ? 'visible' : ''}`} />
              <span className="line-label test-label">T</span>
              <span className="line-label control-label">C</span>
              <span className="cassette-arrow">SAMPLE →</span>
            </div>
          )}
          <div className="alignment-guide"><span>ALIGN STRIP HERE</span></div>
          <div className="stage-caption"><ScanLine size={15} /> Keep cassette flat · lines visible · avoid glare</div>
        </div>
        <div className="capture-actions">
          <button className="button button-dark" onClick={() => void capturePhoto()}><Camera size={17} /> Capture photo</button>
          <button className="button button-outline" onClick={() => uploadRef.current?.click()}><ImagePlus size={17} /> Upload image</button>
          <input ref={cameraRef} className="visually-hidden" type="file" accept="image/*" capture="environment" onChange={event => handleImage(event.target.files?.[0])} />
          <input ref={uploadRef} className="visually-hidden" type="file" accept="image/*" onChange={event => handleImage(event.target.files?.[0])} />
        </div>
        {(busy || imageCheck || imageError) && (
          <div className={`image-check ${imageError ? 'error' : ''}`} aria-live="polite">
            {imageError ? <AlertCircle size={16} /> : imageCheck?.quality === 'good' ? <Check size={16} /> : <Sun size={16} />}
            <span>{busy ? 'Checking image lighting…' : imageError || (imageCheck ? `${imageCheck.quality === 'good' ? 'Image looks visible' : 'Image may be hard to read'} · ${imageCheck.width} × ${imageCheck.height}px. Confirm lines manually.` : '')}</span>
          </div>
        )}

        <div className="manual-block">
          <div className="manual-heading"><div><p className="eyebrow">MANUAL READ · REQUIRED</p><p>Choose the observed line pattern</p></div><span className="demo-label">SIMULATOR</span></div>
          <div className="outcome-options" role="group" aria-label="Manual strip result">
            {outcomeOptions.map(option => (
              <button
                key={option.value}
                className={`outcome-option ${outcome === option.value ? 'selected' : ''}`}
                onClick={() => onOutcomeChange(simulateStrip(option.value))}
                aria-pressed={outcome === option.value}
              >
                <span className={`mini-strip ${option.value}`}><i />{option.value === 'positive' && <b />}</span>
                <span><strong>{option.title}</strong><small>{option.detail}</small></span>
                {outcome === option.value && <Check size={16} className="selected-check" />}
              </button>
            ))}
          </div>
          <p className="tiny-note">The camera checks image visibility only; it does not diagnose or determine the result. Follow the kit instructions and reading window.</p>
        </div>

        <div className="preset-row">
          <span>Try a sample</span>
          {presets.map(preset => (
            <button key={preset.label} onClick={() => { onOutcomeChange(preset.outcome); onContextChange(preset.context); }} className="preset-button">{preset.label}</button>
          ))}
        </div>
      </section>

      <section className="panel context-panel">
        <div className="section-heading compact">
          <div><p className="eyebrow">02 / NON-IDENTIFYING CONTEXT</p><h2>Clinical picture</h2></div>
          <span className="step-count">4 checks</span>
        </div>
        <p className="panel-intro">No patient details. Choose only what changes the guidance.</p>
        <label className="field-label">Suspected syndrome
          <select value={context.syndrome} onChange={event => updateContext('syndrome', event.target.value as ClinicalContext['syndrome'])}>
            <option value="uti">Urinary tract infection</option>
            <option value="sepsis">Sepsis / severe infection</option>
            <option value="other">Other / not yet clear</option>
          </select>
        </label>
        <label className="field-label">Current stability
          <select value={context.stability} onChange={event => updateContext('stability', event.target.value as ClinicalContext['stability'])}>
            <option value="stable">Stable</option>
            <option value="unstable">Unstable / deteriorating</option>
          </select>
        </label>
        <div className="paired-fields">
          <label className="field-label">Pregnancy
            <select value={context.pregnancy} onChange={event => updateContext('pregnancy', event.target.value as ClinicalContext['pregnancy'])}>
              <option value="unknown">Not assessed</option><option value="yes">Possible / confirmed</option><option value="no">Not pregnant</option>
            </select>
          </label>
          <label className="field-label">Renal concern
            <select value={context.renalConcern} onChange={event => updateContext('renalConcern', event.target.value as ClinicalContext['renalConcern'])}>
              <option value="unknown">Not assessed</option><option value="yes">Yes / impaired</option><option value="no">No known concern</option>
            </select>
          </label>
        </div>
        <div className="local-only-note"><span className="lock-mark">⌑</span><span><strong>No patient records</strong><br />Selections exist in memory only and clear when you refresh or close this page.</span></div>
      </section>
    </div>
  );
}
