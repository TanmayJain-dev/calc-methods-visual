'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, ChevronLeft, ChevronRight, Play, Pause, RotateCcw, CheckCircle2, Info } from 'lucide-react';

type KeyId =
  | 'shift' | 'alpha' | 'mode' | 'on' | 'replay' | 'del' | 'ac'
  | 'fraction' | 'sqrt' | 'square' | 'power' | 'log' | 'ln' | 'sin' | 'cos' | 'tan'
  | 'lparen' | 'rparen' | 'comma' | 'div' | 'mul' | 'minus' | 'plus' | 'equals'
  | 'n0' | 'n1' | 'n2' | 'n3' | 'n4' | 'n5' | 'n6' | 'n7' | 'n8' | 'n9' | 'dot' | 'neg'
  | 'calc' | 'integral' | 'inverse' | 'logbase' | 'dms' | 'rcl' | 'eng' | 'sd' | 'memory' | 'ans';

type KeyDef = { id: KeyId; label: string; sub?: string; tone?: 'function' | 'control' | 'operator' | 'number' };

const KEY_ROWS: KeyDef[][] = [
  [
    { id: 'shift', label: 'SHIFT', tone: 'control' },
    { id: 'alpha', label: 'ALPHA', tone: 'control' },
    { id: 'replay', label: 'REPLAY', sub: '▲ ▼ ◀ ▶', tone: 'control' },
    { id: 'mode', label: 'MODE', sub: 'SETUP', tone: 'control' },
    { id: 'on', label: 'ON', tone: 'control' },
  ],
  [
    { id: 'calc', label: 'CALC', sub: 'SOLVE', tone: 'function' },
    { id: 'integral', label: '∫ / □', tone: 'function' },
    { id: 'inverse', label: 'x⁻¹', tone: 'function' },
    { id: 'logbase', label: 'log□', tone: 'function' },
  ],
  [
    { id: 'fraction', label: 'a b/c', sub: 'd/c', tone: 'function' },
    { id: 'sqrt', label: '√', tone: 'function' },
    { id: 'square', label: 'x²', sub: '³√', tone: 'function' },
    { id: 'power', label: 'x^□', sub: 'x⁻¹', tone: 'function' },
    { id: 'log', label: 'log', sub: '10ˣ', tone: 'function' },
    { id: 'ln', label: 'ln', sub: 'eˣ', tone: 'function' },
  ],
  [
    { id: 'neg', label: '(−)', tone: 'operator' },
    { id: 'dms', label: '° ′ ″', tone: 'function' },
    { id: 'sin', label: 'hyp / sin', sub: 'sin⁻¹', tone: 'function' },
    { id: 'cos', label: 'cos', sub: 'cos⁻¹', tone: 'function' },
    { id: 'tan', label: 'tan', sub: 'tan⁻¹', tone: 'function' },
  ],
  [
    { id: 'rcl', label: 'RCL', sub: 'STO', tone: 'function' },
    { id: 'eng', label: 'ENG', tone: 'function' },
    { id: 'lparen', label: '(', tone: 'operator' },
    { id: 'rparen', label: ')', tone: 'operator' },
    { id: 'sd', label: 'S⇔D', tone: 'function' },
    { id: 'memory', label: 'M+', tone: 'function' },
  ],
  [
    { id: 'n7', label: '7', tone: 'number' },
    { id: 'n8', label: '8', tone: 'number' },
    { id: 'n9', label: '9', tone: 'number' },
    { id: 'del', label: 'DEL', tone: 'control' },
    { id: 'ac', label: 'AC', tone: 'control' },
  ],
  [
    { id: 'n4', label: '4', tone: 'number' },
    { id: 'n5', label: '5', tone: 'number' },
    { id: 'n6', label: '6', tone: 'number' },
    { id: 'mul', label: '×', tone: 'operator' },
    { id: 'div', label: '÷', tone: 'operator' },
  ],
  [
    { id: 'n1', label: '1', tone: 'number' },
    { id: 'n2', label: '2', tone: 'number' },
    { id: 'n3', label: '3', tone: 'number' },
    { id: 'plus', label: '+', tone: 'operator' },
    { id: 'minus', label: '−', tone: 'operator' },
  ],
  [
    { id: 'n0', label: '0', tone: 'number' },
    { id: 'dot', label: '.', tone: 'number' },
    { id: 'comma', label: '×10ˣ', tone: 'function' },
    { id: 'ans', label: 'Ans', tone: 'function' },
    { id: 'equals', label: '=', tone: 'operator' },
  ],
];

type Model = { id: string; label: string; family: string; ready: boolean; note: string };
const MODELS: Model[] = [
  { id: 'fx-991es-plus-original', label: 'Casio fx-991ES PLUS (1st edition)', family: 'ES PLUS', ready: false, note: 'First-edition layout is a separate profile.' },
  { id: 'fx-991es-plus-2', label: 'Casio fx-991ES PLUS (2nd edition)', family: 'ES PLUS · 2nd edition', ready: true, note: 'Keypad reference matched against your uploaded photograph; physical key behaviour still needs testing.' },
  { id: 'fx-991cw', label: 'Casio fx-991CW', family: 'ClassWiz CW', ready: false, note: 'Redesigned keypad and icon-based HOME menu. Its key positions are not interchangeable with ES PLUS.' },
  { id: 'fx-991ex', label: 'Casio fx-991EX', family: 'ClassWiz EX', ready: false, note: 'Earlier ClassWiz keypad and menu system; separate profile required.' },
  { id: 'fx-991ms-2', label: 'Casio fx-991MS-2', family: 'MS', ready: false, note: 'Older two-line display and different input conventions.' },
];

type Step =
  | { kind: 'explain' | 'decision' | 'finish'; title: string; body: string; math?: string; interval?: string }
  | { kind: 'calculator'; title: string; body: string; keys: KeyId[]; expression: string; result: string; resultLabel: string };

const numKeys = (value: string): KeyId[] => value.split('').map((char) => {
  if (char === '.') return 'dot';
  if (char === '-') return 'minus';
  return `n${char}` as KeyId;
});
const expressionKeys = (value: number): KeyId[] => [
  'ac', ...numKeys(String(value)), 'power', 'n3', 'minus', 'n4', 'mul',
  ...numKeys(String(value)), 'minus', 'n9', 'equals',
];
const midpointKeys = (left: number, right: number): KeyId[] => [
  'ac', 'lparen', ...numKeys(String(left)), 'plus', ...numKeys(String(right)), 'rparen', 'div', 'n2', 'equals',
];

const BISECTION_STEPS: Step[] = [
  { kind: 'explain', title: 'Understand the problem', body: 'Find a real root of f(x) = x³ − 4x − 9 using the Bisection Method. We are given the starting interval [2, 3]. First, verify that the interval brackets a root.', math: 'f(2) = −9,  f(3) = 6' },
  { kind: 'calculator', title: 'Check the left endpoint: f(2)', body: 'Enter the function at x = 2. We will use the same expression pattern for each midpoint.', keys: expressionKeys(2), expression: '2³ − 4 × 2 − 9', result: '−9', resultLabel: 'f(2)' },
  { kind: 'calculator', title: 'Check the right endpoint: f(3)', body: 'Now evaluate the same function at x = 3. Opposite signs mean at least one root lies between 2 and 3.', keys: expressionKeys(3), expression: '3³ − 4 × 3 − 9', result: '6', resultLabel: 'f(3)' },
  { kind: 'decision', title: 'The interval is valid', body: 'Because f(2) × f(3) is negative, the function changes sign across [2, 3]. The Bisection Method can start. Keep the endpoints in your exam table.', math: 'f(2) · f(3) = (−9)(6) < 0', interval: 'Current interval: [2, 3]' },

  { kind: 'explain', title: 'Iteration 1 · calculate the midpoint', body: 'Take the average of the two endpoints. This midpoint becomes the first approximation, c₁.', math: 'c₁ = (2 + 3) / 2' },
  { kind: 'calculator', title: 'Calculate c₁ on the calculator', body: 'Press the highlighted keys in order. The calculator should return 2.5.', keys: midpointKeys(2, 3), expression: '(2 + 3) ÷ 2', result: '2.5', resultLabel: 'c₁' },
  { kind: 'calculator', title: 'Evaluate f(c₁) = f(2.5)', body: 'Clear the previous result, enter the cubic function with x = 2.5, then press equals.', keys: expressionKeys(2.5), expression: '2.5³ − 4 × 2.5 − 9', result: '−3.375', resultLabel: 'f(c₁)' },
  { kind: 'decision', title: 'Update the interval · iteration 1', body: 'The midpoint gives a negative value. Since f(3) is positive, the sign change is now between 2.5 and 3. Discard [2, 2.5].', math: 'f(2.5) < 0,  f(3) > 0', interval: 'New interval: [2.5, 3]' },

  { kind: 'explain', title: 'Iteration 2 · narrow the interval', body: 'Use the new endpoints. The midpoint of 2.5 and 3 is the next approximation.', math: 'c₂ = (2.5 + 3) / 2' },
  { kind: 'calculator', title: 'Calculate c₂', body: 'Enter the average of the updated endpoints.', keys: midpointKeys(2.5, 3), expression: '(2.5 + 3) ÷ 2', result: '2.75', resultLabel: 'c₂' },
  { kind: 'calculator', title: 'Evaluate f(c₂) = f(2.75)', body: 'Use the same function-entry pattern with x = 2.75.', keys: expressionKeys(2.75), expression: '2.75³ − 4 × 2.75 − 9', result: '0.796875', resultLabel: 'f(c₂)' },
  { kind: 'decision', title: 'Update the interval · iteration 2', body: 'This value is positive, while f(2.5) is negative. Keep the left endpoint and replace the right endpoint with 2.75.', math: 'f(2.5) < 0,  f(2.75) > 0', interval: 'New interval: [2.5, 2.75]' },

  { kind: 'explain', title: 'Iteration 3 · calculate the next midpoint', body: 'The interval is smaller now. Repeat the midpoint formula with the latest endpoints.', math: 'c₃ = (2.5 + 2.75) / 2' },
  { kind: 'calculator', title: 'Calculate c₃', body: 'Enter the updated endpoints and divide their sum by 2.', keys: midpointKeys(2.5, 2.75), expression: '(2.5 + 2.75) ÷ 2', result: '2.625', resultLabel: 'c₃' },
  { kind: 'calculator', title: 'Evaluate f(c₃) = f(2.625)', body: 'Substitute 2.625 into the original function.', keys: expressionKeys(2.625), expression: '2.625³ − 4 × 2.625 − 9', result: '−1.412109375', resultLabel: 'f(c₃)' },
  { kind: 'decision', title: 'Update the interval · iteration 3', body: 'The function value is negative. The positive endpoint remains 2.75, so the new bracket is [2.625, 2.75].', math: 'f(2.625) < 0,  f(2.75) > 0', interval: 'New interval: [2.625, 2.75]' },

  { kind: 'explain', title: 'Iteration 4 · calculate the midpoint', body: 'Repeat the same process. Only the interval endpoints change; the method itself stays the same.', math: 'c₄ = (2.625 + 2.75) / 2' },
  { kind: 'calculator', title: 'Calculate c₄', body: 'Enter the new endpoints to obtain the fourth approximation.', keys: midpointKeys(2.625, 2.75), expression: '(2.625 + 2.75) ÷ 2', result: '2.6875', resultLabel: 'c₄' },
  { kind: 'calculator', title: 'Evaluate f(c₄) = f(2.6875)', body: 'Evaluate the same cubic expression at the new midpoint.', keys: expressionKeys(2.6875), expression: '2.6875³ − 4 × 2.6875 − 9', result: '−0.339111328125', resultLabel: 'f(c₄)' },
  { kind: 'decision', title: 'Update the interval · iteration 4', body: 'The value is still negative, so the root remains between 2.6875 and 2.75.', math: 'f(2.6875) < 0,  f(2.75) > 0', interval: 'New interval: [2.6875, 2.75]' },

  { kind: 'explain', title: 'Iteration 5 · final midpoint for this example', body: 'One more bisection halves the interval again. This gives the fifth midpoint approximation.', math: 'c₅ = (2.6875 + 2.75) / 2' },
  { kind: 'calculator', title: 'Calculate c₅', body: 'Enter the final midpoint calculation.', keys: midpointKeys(2.6875, 2.75), expression: '(2.6875 + 2.75) ÷ 2', result: '2.71875', resultLabel: 'c₅' },
  { kind: 'calculator', title: 'Evaluate f(c₅) = f(2.71875)', body: 'Evaluate the function at the fifth midpoint. Its positive sign tells us which half-interval to retain.', keys: expressionKeys(2.71875), expression: '2.71875³ − 4 × 2.71875 − 9', result: '0.220916748046875', resultLabel: 'f(c₅)' },
  { kind: 'finish', title: 'Bisection solution · exam-ready conclusion', body: 'Since f(c₅) is positive and f(2.6875) is negative, the root is bracketed by [2.6875, 2.71875]. The fifth midpoint is 2.71875. If a more accurate answer is required, continue bisecting this smaller interval.', math: 'Root ∈ [2.6875, 2.71875]  ·  c₅ = 2.71875', interval: 'After 5 iterations: [2.6875, 2.71875]' },
];

const KEY_INPUT: Partial<Record<KeyId, string>> = {
  lparen: '(', rparen: ')', comma: 'E', div: '÷', mul: '×', minus: '−', plus: '+',
  n0: '0', n1: '1', n2: '2', n3: '3', n4: '4', n5: '5', n6: '6', n7: '7', n8: '8', n9: '9', dot: '.', neg: '(−)',
  calc: 'CALC', integral: '∫', inverse: 'x⁻¹', logbase: 'log□', dms: '°′″', rcl: 'RCL', eng: 'ENG', sd: 'S⇔D', memory: 'M+', ans: 'Ans', power: '^',
};

const KEY_LABELS: Record<KeyId, string> = {
  shift: 'SHIFT', alpha: 'ALPHA', mode: 'MODE', on: 'ON', replay: 'REPLAY', del: 'DEL', ac: 'AC',
  fraction: 'a b/c', sqrt: '√', square: 'x²', power: 'x^□', log: 'log', ln: 'ln', sin: 'sin', cos: 'cos', tan: 'tan',
  lparen: '(', rparen: ')', comma: '×10ˣ', div: '÷', mul: '×', minus: '−', plus: '+', equals: '=',
  n0: '0', n1: '1', n2: '2', n3: '3', n4: '4', n5: '5', n6: '6', n7: '7', n8: '8', n9: '9', dot: '.', neg: '(−)',
};

const CASIO_IMAGE = 'https://www.casio.com/content/dam/casio/product-info/locales/in/en/calc/product/scientific/F/FX/FX9/fx-991ESPLUS-2/assets/fx-991ES_PLUS-2_F.png.transform/main-visual-sp/image.png';

const KEY_HOTSPOTS: { id: KeyId; x: number; y: number; w: number; h: number }[] = [
  { id: 'shift', x: 13, y: 39.2, w: 11, h: 4.2 },
  { id: 'alpha', x: 27.5, y: 39.2, w: 11, h: 4.2 },
  { id: 'replay', x: 50, y: 42.5, w: 25, h: 9 },
  { id: 'mode', x: 73, y: 39.2, w: 11, h: 4.2 },
  { id: 'on', x: 86.5, y: 39.2, w: 11, h: 4.2 },
  { id: 'calc', x: 13, y: 48, w: 12, h: 4.3 },
  { id: 'integral', x: 27.5, y: 48, w: 12, h: 4.3 },
  { id: 'inverse', x: 73, y: 48, w: 12, h: 4.3 },
  { id: 'logbase', x: 86.5, y: 48, w: 12, h: 4.3 },
  { id: 'fraction', x: 13, y: 54, w: 12, h: 4.3 },
  { id: 'sqrt', x: 27.5, y: 54, w: 12, h: 4.3 },
  { id: 'square', x: 42.5, y: 54, w: 12, h: 4.3 },
  { id: 'power', x: 57.5, y: 54, w: 12, h: 4.3 },
  { id: 'log', x: 73, y: 54, w: 12, h: 4.3 },
  { id: 'ln', x: 86.5, y: 54, w: 12, h: 4.3 },
  { id: 'neg', x: 13, y: 60, w: 12, h: 4.3 },
  { id: 'dms', x: 27.5, y: 60, w: 12, h: 4.3 },
  { id: 'sin', x: 42.5, y: 60, w: 12, h: 4.3 },
  { id: 'cos', x: 57.5, y: 60, w: 12, h: 4.3 },
  { id: 'tan', x: 73, y: 60, w: 12, h: 4.3 },
  { id: 'rcl', x: 13, y: 66, w: 12, h: 4.3 },
  { id: 'eng', x: 27.5, y: 66, w: 12, h: 4.3 },
  { id: 'lparen', x: 42.5, y: 66, w: 12, h: 4.3 },
  { id: 'rparen', x: 57.5, y: 66, w: 12, h: 4.3 },
  { id: 'sd', x: 73, y: 66, w: 12, h: 4.3 },
  { id: 'memory', x: 86.5, y: 66, w: 12, h: 4.3 },
  { id: 'n7', x: 16, y: 73, w: 14, h: 5.1 },
  { id: 'n8', x: 34, y: 73, w: 14, h: 5.1 },
  { id: 'n9', x: 52, y: 73, w: 14, h: 5.1 },
  { id: 'del', x: 70, y: 73, w: 14, h: 5.1 },
  { id: 'ac', x: 87, y: 73, w: 14, h: 5.1 },
  { id: 'n4', x: 16, y: 80.5, w: 14, h: 5.1 },
  { id: 'n5', x: 34, y: 80.5, w: 14, h: 5.1 },
  { id: 'n6', x: 52, y: 80.5, w: 14, h: 5.1 },
  { id: 'mul', x: 70, y: 80.5, w: 14, h: 5.1 },
  { id: 'div', x: 87, y: 80.5, w: 14, h: 5.1 },
  { id: 'n1', x: 16, y: 88, w: 14, h: 5.1 },
  { id: 'n2', x: 34, y: 88, w: 14, h: 5.1 },
  { id: 'n3', x: 52, y: 88, w: 14, h: 5.1 },
  { id: 'plus', x: 70, y: 88, w: 14, h: 5.1 },
  { id: 'minus', x: 87, y: 88, w: 14, h: 5.1 },
  { id: 'n0', x: 16, y: 95.5, w: 14, h: 5.1 },
  { id: 'dot', x: 34, y: 95.5, w: 14, h: 5.1 },
  { id: 'comma', x: 52, y: 95.5, w: 14, h: 5.1 },
  { id: 'ans', x: 70, y: 95.5, w: 14, h: 5.1 },
  { id: 'equals', x: 87, y: 95.5, w: 14, h: 5.1 },
];

function PhysicalCalculator({ activeKey, screen }: { activeKey: KeyId | null; screen: string }) {
  return (
    <div className="relative mx-auto w-full max-w-[310px]">
      <div className="relative aspect-[0.48/1] w-full overflow-hidden rounded-[18px] bg-[#181818] shadow-[0_12px_28px_rgba(0,0,0,0.24)]">
        <img src={CASIO_IMAGE} alt="Casio fx-991ES PLUS 2nd edition calculator" className="absolute inset-0 h-full w-full object-contain" />
        <div className="pointer-events-none absolute left-[27%] top-[15.5%] flex h-[14%] w-[47%] items-center justify-end overflow-hidden rounded-[3px] px-[3%]">
          <span className="max-w-full overflow-hidden text-right font-mono text-[clamp(7px,1.15vw,11px)] font-semibold leading-tight text-[#253426]">{screen || '0'}</span>
        </div>
        {KEY_HOTSPOTS.map((key, index) => (
          <div key={key.id + '-' + index} className={`pointer-events-none absolute rounded-[7px] transition-all duration-200 ${activeKey === key.id ? 'z-10 scale-[0.94] border-2 border-orange-300 bg-orange-400/65 shadow-[0_0_0_3px_rgba(249,115,22,0.42),0_0_18px_rgba(249,115,22,0.8)]' : ''}`} style={{ left: `${key.x - key.w / 2}%`, top: `${key.y - key.h / 2}%`, width: `${key.w}%`, height: `${key.h}%` }} />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-[9px] text-[var(--ink-muted)]">
        <span>Official Casio product image</span><span className="font-semibold text-orange-500">Orange = active key</span>
      </div>
    </div>
  );
}

const ITERATION_ROWS = [
  { i: '1', a: '2', b: '3', fa: '−9', fb: '6', c: '2.5', fc: '−3.375', next: '[2.5, 3]', reveal: 6 },
  { i: '2', a: '2.5', b: '3', fa: '−3.375', fb: '6', c: '2.75', fc: '0.796875', next: '[2.5, 2.75]', reveal: 10 },
  { i: '3', a: '2.5', b: '2.75', fa: '−3.375', fb: '0.796875', c: '2.625', fc: '−1.412109375', next: '[2.625, 2.75]', reveal: 14 },
  { i: '4', a: '2.625', b: '2.75', fa: '−1.412109375', fb: '0.796875', c: '2.6875', fc: '−0.339111328125', next: '[2.6875, 2.75]', reveal: 18 },
  { i: '5', a: '2.6875', b: '2.75', fa: '−0.339111328125', fb: '0.796875', c: '2.71875', fc: '0.220916748046875', next: '[2.6875, 2.71875]', reveal: 22 },
];

function BisectionTable({ stepIndex, keyIndex }: { stepIndex: number; keyIndex: number }) {
  const visible = ITERATION_ROWS.filter((row) => {
    if (stepIndex > row.reveal) return true;
    if (stepIndex < row.reveal) return false;
    const revealStep = BISECTION_STEPS[row.reveal];
    return revealStep.kind === 'calculator' && keyIndex >= revealStep.keys.length - 1;
  });
  return (
    <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-2.5 sm:p-3">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">Working table</p><h4 className="text-sm font-bold text-[var(--ink-primary)]">Bisection iterations</h4></div>
        <span className="font-mono text-[10px] text-[var(--ink-muted)]">{visible.length}/5 rows calculated</span>
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-left text-[11px]">
          <thead><tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]"><th className="px-2 py-2">i</th><th className="px-2 py-2">a</th><th className="px-2 py-2">b</th><th className="px-2 py-2">f(a)</th><th className="px-2 py-2">f(b)</th><th className="px-2 py-2">c</th><th className="px-2 py-2">f(c)</th><th className="px-2 py-2">New interval</th></tr></thead>
          <tbody>
            {visible.map((row) => <tr key={row.i} className="border-b border-[var(--border-subtle)] last:border-0"><td className="px-2 py-2 font-mono">{row.i}</td><td className="px-2 py-2 font-mono">{row.a}</td><td className="px-2 py-2 font-mono">{row.b}</td><td className="px-2 py-2 font-mono">{row.fa}</td><td className="px-2 py-2 font-mono">{row.fb}</td><td className="px-2 py-2 font-mono font-bold text-[var(--ink-primary)]">{row.c}</td><td className="px-2 py-2 font-mono">{row.fc}</td><td className="px-2 py-2 font-mono text-[var(--converged)]">{row.next}</td></tr>)}
            {visible.length === 0 && <tr><td colSpan={8} className="px-2 py-5 text-center text-[var(--ink-muted)]">The table will fill as each midpoint and function value is calculated.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="space-y-1.5 md:hidden">
        {visible.map((row) => <div key={row.i} className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
          <div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold text-[var(--ink-primary)]">Iteration {row.i}</span><span className="font-mono text-[10px] text-[var(--converged)]">{row.next}</span></div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]"><span className="text-[var(--ink-muted)]">a = <b className="font-mono text-[var(--ink-primary)]">{row.a}</b></span><span className="text-[var(--ink-muted)]">b = <b className="font-mono text-[var(--ink-primary)]">{row.b}</b></span><span className="text-[var(--ink-muted)]">f(a) = <b className="font-mono text-[var(--ink-primary)]">{row.fa}</b></span><span className="text-[var(--ink-muted)]">f(b) = <b className="font-mono text-[var(--ink-primary)]">{row.fb}</b></span><span className="text-[var(--ink-muted)]">c = <b className="font-mono text-[var(--ink-primary)]">{row.c}</b></span><span className="text-[var(--ink-muted)]">f(c) = <b className="font-mono text-[var(--ink-primary)]">{row.fc}</b></span></div>
        </div>)}
        {visible.length === 0 && <p className="py-4 text-center text-xs text-[var(--ink-muted)]">Your iteration rows appear here as you work through the example.</p>}
      </div>
    </section>
  );
}

export function CalculatorGuide({ topicId }: { topicId: string }) {
  const [modelId, setModelId] = useState('fx-991es-plus-2');
  const [stepIndex, setStepIndex] = useState(0);
  const [keyIndex, setKeyIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoWalk, setAutoWalk] = useState(false);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('calcmethods-calculator-model');
      if (saved && MODELS.some((model) => model.id === saved)) setModelId(saved === 'fx-991es-plus-original' ? 'fx-991es-plus-2' : saved);
    } catch {}
    setStorageReady(true);
  }, []);

  const selectedModel = useMemo(() => MODELS.find((model) => model.id === modelId) ?? MODELS[0], [modelId]);
  const step = BISECTION_STEPS[stepIndex];
  const isCalculatorStep = step.kind === 'calculator';
  const activeKey = isCalculatorStep && keyIndex >= 0 ? step.keys[Math.min(keyIndex, step.keys.length - 1)] : null;
  const screen = isCalculatorStep
    ? keyIndex >= step.keys.length - 1
      ? step.result
      : keyIndex >= 0
        ? step.keys.slice(0, keyIndex + 1).reduce((value, key) => key === 'ac' ? '' : value + (KEY_INPUT[key] ?? ''), '') || '0'
        : 'Ready'
    : 'Ready';

  useEffect(() => {
    if (!isPlaying || !isCalculatorStep) return;
    if (keyIndex >= step.keys.length - 1) {
      const done = window.setTimeout(() => setIsPlaying(false), 650);
      return () => window.clearTimeout(done);
    }
    const timer = window.setTimeout(() => setKeyIndex((index) => index + 1), 900);
    return () => window.clearTimeout(timer);
  }, [isPlaying, isCalculatorStep, keyIndex, step]);

  useEffect(() => {
    if (!autoWalk) return;
    if (stepIndex >= BISECTION_STEPS.length - 1) {
      setAutoWalk(false);
      return;
    }
    if (isCalculatorStep) {
      if (keyIndex < 0) {
        setKeyIndex(0);
        setIsPlaying(true);
        return;
      }
      if (isPlaying || keyIndex < step.keys.length - 1) return;
      const timer = window.setTimeout(() => {
        setStepIndex((index) => Math.min(BISECTION_STEPS.length - 1, index + 1));
        setKeyIndex(-1);
      }, 1400);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setStepIndex((index) => Math.min(BISECTION_STEPS.length - 1, index + 1));
      setKeyIndex(-1);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [autoWalk, stepIndex, isCalculatorStep, keyIndex, isPlaying, step]);

  const goToStep = (next: number) => {
    setAutoWalk(false);
    setIsPlaying(false);
    setKeyIndex(-1);
    setStepIndex(Math.max(0, Math.min(BISECTION_STEPS.length - 1, next)));
  };
  const playKeys = () => {
    if (!isCalculatorStep) return;
    setKeyIndex(0);
    setIsPlaying(true);
  };
  const changeModel = (nextId: string) => {
    setModelId(nextId);
    setAutoWalk(false);
    setKeyIndex(-1);
    setIsPlaying(false);
    try { window.localStorage.setItem('calcmethods-calculator-model', nextId); } catch {}
  };

  if (topicId !== 'bisection') {
    return (
      <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-grotesk text-base font-bold text-[var(--ink-primary)]">Scientific calculator · guided solution</h3><p className="mt-1 text-sm text-[var(--ink-muted)]">Your selected model is saved for the next topic.</p></div>
          <select value={modelId} onChange={(event) => changeModel(event.target.value)} className="max-w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--ink-primary)]">{MODELS.map((model) => <option key={model.id} value={model.id}>{model.label}</option>)}</select>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-subtle)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]"><Calculator className="h-5 w-5" /></div>
            <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Learn by doing</p><h3 className="font-grotesk text-lg font-bold text-[var(--ink-primary)] sm:text-xl">Solve Bisection with your calculator</h3><p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">Follow each calculation as the calculator, working table, and explanation update together.</p></div>
          </div>
          <div className="sm:min-w-[245px]">
            <label htmlFor="calculator-model" className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Calculator model</label>
            <select id="calculator-model" value={modelId} onChange={(event) => changeModel(event.target.value)} className="w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--ink-primary)]">{MODELS.map((model) => <option key={model.id} value={model.id}>{model.label}</option>)}</select>
            <p className="mt-1 text-[10px] text-[var(--ink-muted)]">{storageReady ? 'Saved on this device.' : 'Loading…'}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 xl:grid-cols-[minmax(220px,290px)_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col items-center gap-2 xl:sticky xl:top-3 xl:self-start">
          <div className="flex w-full items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">fx-991ES PLUS · 2nd edition</span>
            <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-1 text-[9px] font-semibold text-[var(--ink-muted)]">Live keys</span>
          </div>
          {selectedModel.ready ? <PhysicalCalculator activeKey={activeKey} screen={screen} /> : <div className="rounded-xl border border-dashed border-[var(--border-main)] p-4 text-center text-xs text-[var(--ink-muted)]">{selectedModel.note}</div>}
        </aside>

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-secondary)]">{selectedModel.family} · {selectedModel.ready ? 'verified layout reference' : 'profile pending'}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">Step {stepIndex + 1}/{BISECTION_STEPS.length}</span>
              <button type="button" onClick={() => { setAutoWalk((value) => !value); setIsPlaying(false); setKeyIndex(-1); }} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--ink-secondary)]">{autoWalk ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}{autoWalk ? 'Stop' : 'Auto play'}</button>
            </div>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]"><div className="h-full rounded-full bg-[var(--accent)] transition-all duration-300" style={{ width: `${((stepIndex + 1) / BISECTION_STEPS.length) * 100}%` }} /></div>

          <div className="grid grid-cols-1 gap-3 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <section className="min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">{step.kind === 'calculator' ? 'Calculator action' : step.kind === 'finish' ? 'Final answer' : step.kind === 'decision' ? 'Reasoning' : 'Work it out'}</span>
                {step.kind === 'calculator' && <span className="font-mono text-[9px] text-[var(--ink-muted)]">{Math.max(0, keyIndex + 1)}/{step.keys.length} keys</span>}
              </div>
              <h4 className="mt-1 font-grotesk text-base font-bold leading-snug text-[var(--ink-primary)]">{step.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">{step.body}</p>
              {step.kind !== 'calculator' && step.math && <div className="mt-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 font-mono text-xs font-semibold text-[var(--ink-primary)]">{step.math}</div>}
              {step.kind !== 'calculator' && step.interval && <p className="mt-1.5 text-[10px] font-bold text-[var(--converged)]">{step.interval}</p>}
              {step.kind === 'calculator' && <div className="mt-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2"><p className="text-[9px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Enter</p><p className="mt-1 break-words font-mono text-xs text-[var(--ink-primary)]">{step.expression}</p><p className="mt-1 text-[10px] text-[var(--ink-muted)]">Expected: <strong className="font-mono text-[var(--ink-primary)]">{step.resultLabel} = {step.result}</strong></p></div>}
              {step.kind === 'calculator' && <div className="mt-2 flex flex-wrap gap-1">{step.keys.map((key, index) => <span key={index} className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${index === keyIndex ? 'border-orange-500 bg-orange-400 text-black' : index < keyIndex ? 'border-[var(--converged-border)] bg-[var(--converged-soft)] text-[var(--converged)]' : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'}`}>{KEY_LABELS[key]}</span>)}</div>}
              {step.kind === 'calculator' && <div className="mt-2 flex flex-wrap gap-1.5">
                <button type="button" onClick={() => { setAutoWalk(false); playKeys(); }} className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1.5 text-[10px] font-bold text-white"><Play className="h-3 w-3" /> Replay keys</button>
                <button type="button" onClick={() => { setIsPlaying(false); setKeyIndex(-1); }} className="inline-flex items-center gap-1 rounded-md border border-[var(--border-main)] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--ink-secondary)]"><RotateCcw className="h-3 w-3" /> Reset</button>
              </div>}
              {step.kind !== 'calculator' && <p className="mt-2 text-[10px] text-[var(--ink-muted)]">Review the sign test and update the interval in the table.</p>}
            </section>

            <div className="min-w-0">
              <BisectionTable stepIndex={stepIndex} keyIndex={keyIndex} />
            </div>
          </div>

          <div className="flex min-h-[48px] items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-2">
            <button type="button" onClick={() => goToStep(stepIndex - 1)} disabled={stepIndex === 0} className="inline-flex min-w-[112px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-main)] px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)] disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> Previous</button>
            <button type="button" onClick={() => goToStep(stepIndex + 1)} disabled={stepIndex === BISECTION_STEPS.length - 1} className="inline-flex min-w-[112px] items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Next step <ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

    </section>
  );
}
