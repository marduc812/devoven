'use client';

import { useState } from 'react';
import { FiCopy, FiPlus, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import { hexToRgb } from '@/Components/Functions/Utils';
import styles from './shadow-editor.module.css';

type Shadow = {
  x: number;
  y: number;
  blur: number;
  spread: number;
  opacity: number;
  color: string;
  inset: boolean;
};

const defaultShadow: Shadow = {
  x: 0, y: 18, blur: 40, spread: -8, opacity: 24, color: '#172d23', inset: false,
};

const presets = [
  { name: 'Soft', shadows: [defaultShadow] },
  { name: 'Layered', shadows: [
    { ...defaultShadow, y: 4, blur: 8, spread: -2, opacity: 18 },
    { ...defaultShadow, y: 28, blur: 52, spread: -12, opacity: 34 },
  ] },
  { name: 'Hard edge', shadows: [
    { ...defaultShadow, x: 9, y: 9, blur: 0, spread: 0, opacity: 100 },
  ] },
  { name: 'Inset', shadows: [
    { ...defaultShadow, x: 3, y: 5, blur: 18, spread: 0, opacity: 38, inset: true },
  ] },
  { name: 'Glow', shadows: [
    { ...defaultShadow, y: 0, blur: 45, spread: 5, opacity: 58, color: '#33ad74' },
  ] },
];

const controls = [
  { key: 'x', label: 'Horizontal offset', min: -100, max: 100, unit: 'px' },
  { key: 'y', label: 'Vertical offset', min: -100, max: 100, unit: 'px' },
  { key: 'blur', label: 'Blur radius', min: 0, max: 160, unit: 'px' },
  { key: 'spread', label: 'Spread radius', min: -80, max: 80, unit: 'px' },
  { key: 'opacity', label: 'Opacity', min: 0, max: 100, unit: '%' },
] as const;

const backgrounds = [
  { name: 'Light', className: styles.lightCanvas },
  { name: 'Dark', className: styles.darkCanvas },
] as const;

const sectionLabel = 'text-xs font-bold uppercase tracking-widest text-gray-500';
const button = 'inline-flex min-h-8 items-center justify-center gap-1.5 whitespace-nowrap border px-2.5 py-1 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500';
const secondaryButton = `${button} border-gray-300 bg-white text-gray-700 hover:border-gray-900 hover:bg-gray-50 disabled:cursor-default disabled:opacity-40`;
const primaryButton = `${button} border-gray-900 bg-gray-900 px-4 text-white hover:bg-black`;
const buttonGroup = 'flex flex-wrap items-center gap-2';
const panelHeader = 'flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-gray-300 px-4 py-2.5';

function toggleButton(pressed: boolean) {
  return pressed ? `${button} border-gray-900 bg-gray-100 text-gray-900` : secondaryButton;
}

function shadowValue(shadow: Shadow) {
  const { r, g, b } = hexToRgb(shadow.color)!;
  const lengths = [shadow.x, shadow.y, shadow.blur, shadow.spread].map(value => value + 'px');
  return [
    ...(shadow.inset ? ['inset'] : []),
    ...lengths,
    `rgb(${r} ${g} ${b} / ${shadow.opacity}%)`,
  ].join(' ');
}

export default function ShadowEditor() {
  const [shadows, setShadows] = useState<Shadow[]>([defaultShadow]);
  const [active, setActive] = useState(0);
  const [preset, setPreset] = useState<string | null>('Soft');
  const [background, setBackground] = useState<typeof backgrounds[number]>(backgrounds[0]);
  const [copyStatus, setCopyStatus] = useState('');
  const shadow = shadows[active];
  const values = shadows.map(shadowValue);
  const declaration = `box-shadow: ${values.join(',\n  ')};`;

  function updateShadow(patch: Partial<Shadow>) {
    setShadows(current => current.map((layer, index) => index === active ? { ...layer, ...patch } : layer));
    setPreset(null);
    setCopyStatus('');
  }

  function applyPreset(option: typeof presets[number]) {
    setShadows(option.shadows);
    setActive(0);
    setPreset(option.name);
    setCopyStatus('');
  }

  function addShadow() {
    setShadows([...shadows, { ...defaultShadow, y: 4, blur: 12, spread: 0 }]);
    setActive(shadows.length);
    setPreset(null);
    setCopyStatus('');
  }

  function removeShadow() {
    setShadows(shadows.filter((_, index) => index !== active));
    setActive(Math.min(active, shadows.length - 2));
    setPreset(null);
    setCopyStatus('');
  }

  async function copyCss() {
    try {
      await navigator.clipboard.writeText(declaration);
      setCopyStatus('CSS copied');
    } catch {
      setCopyStatus('Clipboard unavailable. Select the CSS to copy it.');
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-3.5 text-sm text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-gray-300 bg-gray-50 px-4 py-3">
        <div className={buttonGroup} role="group" aria-label="Shadow presets">
          <span className={`${sectionLabel} mr-1`}>Presets</span>
          {presets.map(option => (
            <button type="button" key={option.name} className={toggleButton(preset === option.name)} aria-pressed={preset === option.name} onClick={() => applyPreset(option)}>
              {option.name}
            </button>
          ))}
        </div>
        <button type="button" className={secondaryButton} onClick={() => {
          applyPreset(presets[0]);
          setBackground(backgrounds[0]);
        }}>
          <FiRotateCcw aria-hidden="true" /> Reset
        </button>
      </div>

      <div className="grid gap-3.5 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col border border-gray-300 bg-gray-50" aria-labelledby="box-shadow-preview">
          <div className={panelHeader}>
            <h2 id="box-shadow-preview" className={sectionLabel}>Live preview</h2>
            <div className={buttonGroup} role="group" aria-label="Preview background">
              {backgrounds.map(option => (
                <button type="button" key={option.name} className={toggleButton(background === option)} aria-pressed={background === option} onClick={() => setBackground(option)}>
                  {option.name}
                </button>
              ))}
            </div>
          </div>
          <div className={`${styles.canvas} ${background.className} grid min-h-60 flex-1 place-items-center overflow-hidden md:min-h-72`}>
            <div className={styles.sample} style={{ boxShadow: values.join(', ') }} />
          </div>
        </section>

        <section className="min-w-0 border border-gray-300 bg-white" aria-labelledby="box-shadow-settings">
          <div className={panelHeader}>
            <h2 id="box-shadow-settings" className={sectionLabel}>Shadow settings</h2>
            <button type="button" className={secondaryButton} onClick={addShadow}>
              <FiPlus aria-hidden="true" /> Add layer
            </button>
          </div>
          <div className="flex items-start gap-2 border-b border-gray-300 bg-gray-50 px-4 py-2.5">
            <div className={`${buttonGroup} flex-1`} role="group" aria-label="Shadow layers">
              {shadows.map((_, index) => (
                <button type="button" key={index} className={toggleButton(active === index)} aria-pressed={active === index} onClick={() => setActive(index)}>
                  Layer {index + 1}
                </button>
              ))}
            </div>
            <button type="button" className={secondaryButton} disabled={shadows.length === 1} onClick={removeShadow}
              aria-label={`Remove layer ${active + 1}`} title={`Remove layer ${active + 1}`}>
              <FiTrash2 aria-hidden="true" />
            </button>
          </div>
          <div className="grid gap-2.5 px-4 py-3.5">
            {controls.map(({ key, label, min, max, unit }) => (
              <label className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1 text-xs font-semibold text-gray-700" key={key}>
                <span>{label}</span>
                <span className="font-mono font-normal text-gray-500" aria-hidden="true">{shadow[key]}{unit}</span>
                <input className="col-span-2 h-4 w-full cursor-pointer accent-current text-gray-900" type="range" min={min} max={max} value={shadow[key]} aria-label={label}
                  aria-valuetext={shadow[key] + (unit === '%' ? ' percent' : ' pixels')}
                  onChange={event => updateShadow({ [key]: event.target.valueAsNumber })} />
              </label>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-gray-700">
              <label className="inline-flex min-h-8 cursor-pointer items-center gap-2">
                <input className="h-7 w-8 cursor-pointer border border-gray-300 bg-gray-50" type="color" value={shadow.color} onChange={event => updateShadow({ color: event.target.value })} />
                Shadow color
              </label>
              <label className="inline-flex min-h-8 cursor-pointer items-center gap-2">
                <input className="accent-current text-gray-900" type="checkbox" checked={shadow.inset} onChange={event => updateShadow({ inset: event.target.checked })} /> Inset
              </label>
            </div>
          </div>
        </section>
      </div>

      <section className="min-w-0 border border-gray-300 bg-gray-50" aria-labelledby="box-shadow-css">
        <div className={panelHeader}>
          <div className={buttonGroup}>
            <h2 id="box-shadow-css" className={sectionLabel}>Generated CSS</h2>
            <span className="text-xs text-gray-600" role="status">{copyStatus}</span>
          </div>
          <button type="button" className={primaryButton} onClick={copyCss}><FiCopy aria-hidden="true" /> Copy CSS</button>
        </div>
        <pre className="overflow-x-auto px-4 py-3.5 font-mono text-sm leading-6 text-gray-900"><code>{declaration}</code></pre>
      </section>
    </div>
  );
}
