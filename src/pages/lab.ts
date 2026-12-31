import { gsap } from 'gsap';
import { DEFAULT_LAB, LAB_PRESETS, type LabParams } from '../lib/background';
import type { PageContext } from '../lib/types';

let labState: LabParams = { ...DEFAULT_LAB };
let activePreset = 'Orbit';

const SLIDERS = [
  { key: 'density', label: 'Density', min: 0.4, max: 1.3, step: 0.01 },
  { key: 'scale', label: 'Scale', min: 0.24, max: 0.52, step: 0.01 },
  { key: 'turb', label: 'Turbulence', min: 0, max: 2.4, step: 0.01 },
  { key: 'drift', label: 'Drift', min: 0, max: 2.5, step: 0.05 },
] as const;

type SliderKey = (typeof SLIDERS)[number]['key'];

export function labHtml(): string {
  const presets = Object.keys(LAB_PRESETS)
    .map(
      (name) =>
        `<button type="button" class="lab-chip" data-preset="${name}" aria-pressed="${name === activePreset}">${name}</button>`,
    )
    .join('');

  const sliders = SLIDERS.map(
    ({ key, label, min, max, step }) => `
      <div class="lab-control">
        <div class="lab-control__head">
          <label for="lab-${key}">${label}</label>
          <output id="lab-${key}-out" for="lab-${key}">0.00</output>
        </div>
        <input
          type="range"
          id="lab-${key}"
          data-lab="${key}"
          min="${min}"
          max="${max}"
          step="${step}"
          value="${DEFAULT_LAB[key]}"
        />
      </div>`,
  ).join('');

  return `
    <section class="page page--lab" aria-labelledby="lab-title">
      <div class="lab-panel">
        <header class="lab-head">
          <p class="eyebrow" data-reveal>Playground — 001</p>
          <h1 class="lab-title" id="lab-title" data-reveal>Signal Lab</h1>
          <p class="lab-intro" data-reveal>The backdrop is live. It follows your cursor, adapts to the theme, and listens to every control below. Tune the noise, then send a pulse.</p>
        </header>

        <div class="lab-block" data-reveal>
          <div class="lab-row-head">
            <span class="lab-label">Presets</span>
            <span class="lab-hint">Pick a starting point</span>
          </div>
          <div class="lab-presets" role="group" aria-label="Signal presets">${presets}</div>
        </div>

        <div class="lab-sliders" data-reveal>${sliders}</div>

        <div class="lab-actions" data-reveal>
          <button type="button" class="btn-line" data-lab-action="shuffle">Shuffle signal</button>
          <button type="button" class="btn-line" data-lab-action="pulse">Send pulse</button>
          <button type="button" class="btn-line" data-lab-action="reset">Reset</button>
        </div>

        <div class="lab-readout" data-reveal>
          <span>Seed <b data-seed>0014</b></span>
          <span>Drift <b data-drift>0.90</b></span>
          <span class="lab-live"><i class="status-dot" aria-hidden="true"></i>Live</span>
        </div>
      </div>
    </section>
  `;
}

export function mountLab(root: HTMLElement, ctx: PageContext): void {
  labState = ctx.background.getLab();

  const inputs = Array.from(root.querySelectorAll<HTMLInputElement>('input[data-lab]'));
  const presetButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-preset]'));
  const seedEl = root.querySelector<HTMLElement>('[data-seed]');
  const driftEl = root.querySelector<HTMLElement>('[data-drift]');

  const sync = () => {
    inputs.forEach((input) => {
      const key = input.dataset.lab as SliderKey;
      const value = labState[key];
      const min = Number(input.min);
      const max = Number(input.max);
      const percent = ((value - min) / (max - min)) * 100;

      input.value = String(value);
      input.style.setProperty('--fill', `${percent}%`);

      const output = root.querySelector<HTMLOutputElement>(`#${input.id}-out`);
      if (output) output.value = value.toFixed(2);
    });

    if (seedEl) seedEl.textContent = String(labState.seed).padStart(4, '0');
    if (driftEl) driftEl.textContent = labState.drift.toFixed(2);
    presetButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.preset === activePreset));
    });
  };

  inputs.forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.lab as SliderKey;
      labState = { ...labState, [key]: Number(input.value) };
      activePreset = '';
      ctx.background.applyLab(labState, false);
      sync();
    });
  });

  presetButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const name = button.dataset.preset ?? 'Orbit';
      const preset = LAB_PRESETS[name] ?? DEFAULT_LAB;
      activePreset = name;
      labState = { ...preset };
      ctx.background.applyLab(labState, true);
      sync();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-lab-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.labAction;

      if (action === 'shuffle') {
        labState = { ...labState, seed: Math.floor(Math.random() * 900) + 100 };
        activePreset = '';
        ctx.background.applyLab(labState, false);
        ctx.background.pulseField();
        if (seedEl) {
          gsap.fromTo(seedEl, { opacity: 0.15 }, { opacity: 1, duration: 0.55, ease: 'power2.out' });
        }
      } else if (action === 'pulse') {
        ctx.background.pulseField();
      } else if (action === 'reset') {
        activePreset = 'Orbit';
        labState = { ...DEFAULT_LAB };
        ctx.background.applyLab(labState, true);
      }

      sync();
    });
  });

  sync();
}
