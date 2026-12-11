'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, ChevronLeft, ChevronRight, Info, Keyboard, ShieldCheck } from 'lucide-react';

type CalculatorModel = {
  id: string;
  label: string;
  family: string;
  status: 'manual-checked' | 'in-progress';
  note: string;
};

const MODELS: CalculatorModel[] = [
  {
    id: 'fx-991es-plus-original',
    label: 'Casio fx-991ES PLUS (original)',
    family: 'ES PLUS',
    status: 'manual-checked',
    note: 'The first-generation ES PLUS keypad and menu system.',
  },
  {
    id: 'fx-991es-plus-2',
    label: 'Casio fx-991ES PLUS-2 (2nd edition)',
    family: 'ES PLUS',
    status: 'in-progress',
    note: 'Separate model profile. Key sequence still needs edition-specific checking.',
  },
  {
    id: 'fx-991cw',
    label: 'Casio fx-991CW',
    family: 'ClassWiz CW',
    status: 'in-progress',
    note: 'New icon menu and redesigned keypad; do not follow ES PLUS instructions.',
  },
  {
    id: 'fx-991ex',
    label: 'Casio fx-991EX',
    family: 'ClassWiz EX',
    status: 'in-progress',
    note: 'Earlier ClassWiz interface; distinct from both CW and ES PLUS.',
  },
  {
    id: 'fx-991ms-2',
    label: 'Casio fx-991MS-2',
    family: 'MS',
    status: 'in-progress',
    note: 'Two-line display and older key/menu conventions.',
  },
];

type WalkthroughStep = {
  title: string;
  keys: string[];
  expression: string;
  display: string;
  explanation: string;
};

const BISECTION_STEPS: WalkthroughStep[] = [
  {
    title: 'Calculate the midpoint',
    keys: ['(', '2', '+', '3', ')', '÷', '2', '='],
    expression: '(2 + 3) ÷ 2',
    display: '2.5',
    explanation: 'The midpoint is c₁ = (a + b) / 2. Enter the current interval endpoints, then divide by 2. The calculator returns 2.5.',
  },
  {
    title: 'Start evaluating f(2.5)',
    keys: ['AC', '2', '.', '5', 'x^□', '3'],
    expression: '2.5 ^ 3',
    display: '2.5³',
    explanation: 'Press AC to clear the midpoint result, then enter 2.5 and the power key followed by 3. Do not press = yet; continue entering the full function.',
  },
  {
    title: 'Subtract 4 × 2.5',
    keys: ['−', '4', '×', '2', '.', '5'],
    expression: '2.5³ − 4 × 2.5',
    display: '2.5³ − 4 × 2.5',
    explanation: 'Keep entering the same expression. The calculator applies multiplication before subtraction; wait until the complete function is entered before evaluating.',
  },
  {
    title: 'Subtract 9 and evaluate',
    keys: ['−', '9', '='],
    expression: '2.5³ − 4 × 2.5 − 9',
    display: '−3.375',
    explanation: 'The result is f(2.5) = −3.375. Since f(2) = −9 and f(3) = 6, the root remains in [2.5, 3].',
  },
];

export function CalculatorGuide({ topicId }: { topicId: string }) {
  const [modelId, setModelId] = useState('fx-991es-plus-original');
  const [stepIndex, setStepIndex] = useState(0);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('calcmethods-calculator-model');
      if (saved && MODELS.some((model) => model.id === saved)) setModelId(saved);
    } catch {
      // Keep the default if storage is unavailable.
    }
    setStorageReady(true);
  }, []);

  const selectedModel = useMemo(
    () => MODELS.find((model) => model.id === modelId) ?? MODELS[0],
    [modelId]
  );
  const supported = modelId === 'fx-991es-plus-original';
  const step = BISECTION_STEPS[stepIndex];

  const changeModel = (nextId: string) => {
    setModelId(nextId);
    setStepIndex(0);
    try {
      window.localStorage.setItem('calcmethods-calculator-model', nextId);
    } catch {
      // Selection still works for this session.
    }
  };

  return (
    <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--accent)] shrink-0">
            <Calculator className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="font-grotesk text-base sm:text-lg font-bold text-[var(--ink-primary)]">Calculator walkthrough</h3>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">Follow the keys on your physical calculator while solving this method.</p>
          </div>
        </div>
        <div className="sm:min-w-[260px]">
          <label htmlFor="calculator-model" className="block mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Your calculator</label>
          <select
            id="calculator-model"
            value={modelId}
            onChange={(event) => changeModel(event.target.value)}
            className="w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--ink-primary)]"
            aria-label="Choose your scientific calculator model"
          >
            {MODELS.map((model) => <option key={model.id} value={model.id}>{model.label}</option>)}
          </select>
          <p className="mt-1 text-[11px] text-[var(--ink-muted)]">{storageReady ? 'Saved on this device for future topics.' : 'Loading saved preference…'}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--ink-primary)]">{selectedModel.family}</span>
          {selectedModel.status === 'manual-checked' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 font-semibold text-emerald-700 dark:text-emerald-300"><ShieldCheck className="w-3 h-3" /> Manual checked</span>
          ) : (
            <span className="rounded-full bg-amber-500/10 px-2 py-1 font-semibold text-amber-700 dark:text-amber-300">Profile in progress</span>
          )}
        </div>

        {!supported ? (
          <div className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4">
            <div className="flex items-start gap-2 text-sm font-semibold text-[var(--ink-primary)]"><Info className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" /> This model is not enabled for key-by-key instructions yet.</div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{selectedModel.note} We are keeping this option visible so you can save your model now, but we will not show you an unverified key sequence.</p>
          </div>
        ) : topicId !== 'bisection' ? (
          <div className="rounded-lg border border-[var(--border-main)] bg-[var(--bg-subtle)] p-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Your calculator preference is saved. The first detailed walkthrough is Bisection; more methods will use this same guide format after the test version is reviewed.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">Bisection · evaluate the midpoint</p>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">f(x) = x³ − 4x − 9, initial interval [2, 3]</p>
              </div>
              <span className="text-xs font-mono font-semibold text-[var(--ink-muted)] tabular-nums">Step {stepIndex + 1}/{BISECTION_STEPS.length}</span>
            </div>

            <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-elevated)] p-3 sm:p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]"><Keyboard className="w-3.5 h-3.5" /> Press these keys</div>
              <div className="mt-3 flex flex-wrap gap-2" aria-live="polite">
                {step.keys.map((key, index) => (
                  <span key={index} className="min-w-9 h-10 px-2 rounded-md border border-[var(--border-main)] border-b-[3px] bg-[var(--bg-surface)] flex items-center justify-center font-mono text-sm font-bold text-[var(--ink-primary)]">{key}</span>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[var(--ink-muted)]">Expression entered so far</p>
                  <p className="mt-1 font-mono text-sm break-all text-[var(--ink-primary)]">{step.expression}</p>
                </div>
                <div className="rounded-lg bg-[var(--bg-subtle)] p-3">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[var(--ink-muted)]">Expected display</p>
                  <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--ink-primary)]">{step.display}</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[var(--ink-primary)]">{step.title}</h4>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">{step.explanation}</p>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => setStepIndex((index) => Math.max(0, index - 1))} disabled={stepIndex === 0} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] px-3 py-2 text-sm font-semibold text-[var(--ink-secondary)] disabled:opacity-40">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button type="button" onClick={() => setStepIndex((index) => Math.min(BISECTION_STEPS.length - 1, index + 1))} disabled={stepIndex === BISECTION_STEPS.length - 1} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
                Next key <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}

        <p className="text-[11px] leading-relaxed text-[var(--ink-muted)]">Reference: <a className="underline underline-offset-2 hover:text-[var(--ink-primary)]" href="https://support.casio.com/storage/en/manual/pdf/EN/004/fx-570_991ES_PLUS_EN.pdf" target="_blank" rel="noopener noreferrer">Official Casio fx-991ES PLUS User’s Guide</a>. This sequence is checked against the manual; it has not yet been physically tested on a device.</p>
      </div>
    </section>
  );
}
