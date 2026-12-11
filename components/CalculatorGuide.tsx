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

function PhysicalCalculator({ activeKey, screen, isPlaying }: { activeKey: KeyId | null; screen: string; isPlaying: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[390px] rounded-[30px] border border-[#171717] bg-gradient-to-br from-[#343434] via-[#171717] to-[#080808] p-3 shadow-[0_18px_36px_rgba(0,0,0,0.3)] sm:p-4">
      <div className="rounded-[22px] bg-[#191919] px-3 pb-4 pt-4 sm:px-4">
        <div className="flex items-start justify-between gap-3 px-1 text-white">
          <div><div className="text-[20px] font-black leading-none tracking-tight">CASIO</div><div className="mt-2 text-[11px] font-bold leading-tight">fx-991ES PLUS</div><div className="text-[9px] italic text-[#bdbdbd]">NATURAL-V.P.A.M.</div></div>
          <div className="w-[42%] pt-1"><div className="h-[48px] rounded-md border-[5px] border-[#080808] bg-[#aeb9a4] px-2 py-1 shadow-inner sm:h-[56px]"><div className="text-right text-[7px] text-[#52604b]">Math&nbsp;&nbsp; D</div><div className="mt-1 overflow-hidden text-right font-mono text-[11px] font-semibold leading-tight text-[#20291e] sm:text-[13px]">{screen || '0'}</div></div><div className="mt-1 text-right text-[7px] text-[#c9c9c9]">2nd edition</div></div>
        </div>
        <div className="mt-4 grid grid-cols-[1fr_1fr_1.65fr_1fr_1fr] items-center gap-1.5 px-1">
          <KeyCap id="shift" activeKey={activeKey} label="SHIFT" />
          <KeyCap id="alpha" activeKey={activeKey} label="ALPHA" />
          <div className="mx-auto grid h-[58px] w-[86px] grid-cols-3 grid-rows-3 gap-0.5 rounded-full bg-[#101010] p-1">
            <span /><KeyCap id="replay" activeKey={activeKey} label="▲" tone="control" /><span />
            <KeyCap id="replay" activeKey={activeKey} label="◀" tone="control" /><span className="rounded-full bg-[#242424]" /><KeyCap id="replay" activeKey={activeKey} label="▶" tone="control" />
            <span /><KeyCap id="replay" activeKey={activeKey} label="▼" tone="control" /><span />
          </div>
          <KeyCap id="mode" activeKey={activeKey} label="MODE" sub="SETUP" tone="control" />
          <KeyCap id="on" activeKey={activeKey} label="ON" tone="control" />
        </div>
        <div className="mt-3 space-y-2">
          {KEY_ROWS.slice(1).map((row, rowIndex) => (
            <div key={rowIndex} className={row.length === 4 ? 'grid grid-cols-4 gap-1.5' : row.length === 6 ? 'grid grid-cols-6 gap-1' : 'grid grid-cols-5 gap-1.5'}>
              {row.map((key, index) => <KeyCap key={rowIndex + '-' + index} id={key.id} activeKey={activeKey} label={key.label} sub={key.sub} tone={key.tone} />)}
            </div>
          ))}
        </div>
      </div>
      <div className="px-2 pt-2 text-center text-[8px] font-semibold tracking-[0.18em] text-[#c8c8c8]">TWO-WAY POWER · SOLAR</div>
    </div>
  );
}

function KeyCap({ id, activeKey, label, sub, tone = 'function' }: { id: KeyId; activeKey: KeyId | null; label: string; sub?: string; tone?: KeyDef['tone'] }) {
  const active = activeKey === id;
  return (
    <div className={`relative flex min-w-0 min-h-[34px] flex-col items-center justify-center rounded-[7px] border px-0.5 text-center shadow-[0_2px_0_rgba(0,0,0,0.55)] transition-all duration-300 sm:min-h-[39px] ${tone === 'number' ? 'border-[#555] bg-gradient-to-b from-[#696969] to-[#424242] text-white' : tone === 'operator' ? 'border-[#555] bg-gradient-to-b from-[#777] to-[#454545] text-white' : tone === 'control' ? 'border-[#444] bg-gradient-to-b from-[#d5d5d5] to-[#a8a8a8] text-[#171717]' : 'border-[#080808] bg-gradient-to-b from-[#252525] to-[#101010] text-[#f0f0f0]'} ${active ? 'z-10 translate-y-[2px] scale-[1.06] !border-orange-300 !bg-gradient-to-b !from-orange-300 !to-orange-500 !text-[#17100a] shadow-[0_0_0_3px_rgba(249,115,22,0.35),0_1px_0_rgba(0,0,0,0.5)]' : ''}`}>
      {sub && <span className="absolute -top-[7px] whitespace-nowrap text-[6px] font-semibold text-[#d6bd57]">{sub}</span>}
      <span className="truncate text-[9px] font-bold leading-none sm:text-[10px]">{label}</span>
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
    <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">Working table</p><h4 className="text-sm font-bold text-[var(--ink-primary)]">Bisection iterations</h4></div>
        <span className="font-mono text-[10px] text-[var(--ink-muted)]">{visible.length}/5 rows calculated</span>
      </div>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[760px] text-left text-[11px]">
          <thead><tr className="border-b border-[var(--border-main)] text-[var(--ink-muted)]"><th className="px-2 py-2">i</th><th className="px-2 py-2">a</th><th className="px-2 py-2">b</th><th className="px-2 py-2">f(a)</th><th className="px-2 py-2">f(b)</th><th className="px-2 py-2">c</th><th className="px-2 py-2">f(c)</th><th className="px-2 py-2">New interval</th></tr></thead>
          <tbody>
            {visible.map((row) => <tr key={row.i} className="border-b border-[var(--border-subtle)] last:border-0"><td className="px-2 py-2 font-mono">{row.i}</td><td className="px-2 py-2 font-mono">{row.a}</td><td className="px-2 py-2 font-mono">{row.b}</td><td className="px-2 py-2 font-mono">{row.fa}</td><td className="px-2 py-2 font-mono">{row.fb}</td><td className="px-2 py-2 font-mono font-bold text-[var(--ink-primary)]">{row.c}</td><td className="px-2 py-2 font-mono">{row.fc}</td><td className="px-2 py-2 font-mono text-[var(--converged)]">{row.next}</td></tr>)}
            {visible.length === 0 && <tr><td colSpan={8} className="px-2 py-5 text-center text-[var(--ink-muted)]">The table will fill as each midpoint and function value is calculated.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="space-y-2 sm:hidden">
        {visible.map((row) => <div key={row.i} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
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
            <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Learn by doing</p><h3 className="font-grotesk text-lg font-bold text-[var(--ink-primary)] sm:text-xl">Solve Bisection with your calculator</h3><p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">A complete worked example. Follow the mathematics, then watch the exact key sequence on the calculator.</p></div>
          </div>
          <div className="sm:min-w-[245px]">
            <label htmlFor="calculator-model" className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Calculator model</label>
            <select id="calculator-model" value={modelId} onChange={(event) => changeModel(event.target.value)} className="w-full rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--ink-primary)]">{MODELS.map((model) => <option key={model.id} value={model.id}>{model.label}</option>)}</select>
            <p className="mt-1 text-[10px] text-[var(--ink-muted)]">{storageReady ? 'Preference saved on this device.' : 'Loading preference…'}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-3 sm:gap-5 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,390px)]">
        <div className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-secondary)]">{selectedModel.family} · {selectedModel.ready ? 'layout reference' : 'profile pending'}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">Step {stepIndex + 1} / {BISECTION_STEPS.length}</span>
              <button type="button" onClick={() => { setAutoWalk((value) => !value); setIsPlaying(false); setKeyIndex(-1); }} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--ink-secondary)]">{autoWalk ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}{autoWalk ? 'Stop' : 'Auto play'}</button>
            </div>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]"><div className="h-full rounded-full bg-[var(--accent)] transition-all duration-300" style={{ width: `${((stepIndex + 1) / BISECTION_STEPS.length) * 100}%` }} /></div>

          <BisectionTable stepIndex={stepIndex} keyIndex={keyIndex} />

          <div className="min-h-[210px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--ink-muted)]">{step.kind === 'calculator' ? 'Calculator action' : step.kind === 'finish' ? 'Final answer' : step.kind === 'decision' ? 'Reasoning checkpoint' : 'Work it out'}</div>
            <h4 className="mt-2 font-grotesk text-lg font-bold leading-snug text-[var(--ink-primary)]">{step.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{step.body}</p>
            {step.kind !== 'calculator' && step.math && <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-3 font-mono text-sm font-semibold text-[var(--ink-primary)]">{step.math}</div>}
            {step.kind !== 'calculator' && step.interval && <p className="mt-3 text-sm font-bold text-[var(--converged)]">{step.interval}</p>}
            {step.kind === 'calculator' && <div className="mt-4 space-y-2"><p className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Expression to enter</p><div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-3 font-mono text-sm text-[var(--ink-primary)]">{step.expression}</div><p className="text-xs text-[var(--ink-muted)]">Expected result: <strong className="font-mono text-[var(--ink-primary)]">{step.resultLabel} = {step.result}</strong></p></div>}
          </div>

          {step.kind === 'calculator' ? (
            <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold text-[var(--ink-primary)]">Watch the key sequence</p><span className="font-mono text-[10px] text-[var(--ink-muted)]">{Math.max(0, keyIndex + 1)} / {step.keys.length} keys</span></div>
              <div className="mt-3 flex flex-wrap gap-1.5">{step.keys.map((key, index) => <span key={index} className={`rounded-md border px-2 py-1 font-mono text-xs font-bold ${index === keyIndex ? 'border-amber-500 bg-amber-300 text-black shadow-sm' : index < keyIndex ? 'border-[var(--converged-border)] bg-[var(--converged-soft)] text-[var(--converged)]' : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'}`}>{KEY_LABELS[key]}</span>)}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => { setAutoWalk(false); playKeys(); }} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-bold text-white"><Play className="h-3.5 w-3.5" /> Replay keys</button>
                
                <button type="button" onClick={() => { setIsPlaying(false); setKeyIndex(-1); }} className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-main)] px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)]"><RotateCcw className="h-3.5 w-3.5" /> Reset keys</button>
              </div>
              <div className="mt-2 text-[10px] text-[var(--ink-muted)]">Auto walkthrough pauses on reasoning checkpoints and advances the table as each calculation finishes.</div>

            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-xl border border-[var(--converged-border)] bg-[var(--converged-soft)] p-3 text-xs leading-relaxed text-[var(--ink-secondary)]"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--converged)]" />This is a paper-and-reasoning step. No calculator keys are needed here. Read the sign test and interval update before continuing.</div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <button type="button" onClick={() => goToStep(stepIndex - 1)} disabled={stepIndex === 0} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-main)] px-3 py-2 text-sm font-semibold text-[var(--ink-secondary)] disabled:opacity-40"><ChevronLeft className="h-4 w-4" /> Previous</button>
            <button type="button" onClick={() => goToStep(stepIndex + 1)} disabled={stepIndex === BISECTION_STEPS.length - 1} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Next step <ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="order-first lg:order-last lg:sticky lg:top-4 lg:self-start">
          <div className="mb-3 flex items-center justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--ink-muted)]">Live calculator view</p><p className="text-xs text-[var(--ink-secondary)]">Highlighted key = press now</p></div><span className="rounded-full bg-[var(--bg-subtle)] px-2 py-1 text-[9px] font-bold text-[var(--ink-muted)]">FX-991ES PLUS · 2ND ED.</span></div>
          {selectedModel.ready ? <PhysicalCalculator activeKey={activeKey} screen={screen} isPlaying={isPlaying} /> : <div className="rounded-2xl border border-dashed border-[var(--border-main)] bg-[var(--bg-elevated)] p-6 text-center"><Info className="mx-auto h-6 w-6 text-[var(--ink-muted)]" /><p className="mt-3 text-sm font-bold text-[var(--ink-primary)]">This keypad profile is not ready yet</p><p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">{selectedModel.note}</p></div>}
          {selectedModel.ready && <p className="mt-3 text-[10px] leading-relaxed text-[var(--ink-muted)]">Keypad arrangement is based on the fx-991ES PLUS 2nd-edition photo you supplied. This is still a CSS reconstruction, not a photograph or a physically tested simulator.</p>}
        </div>
      </div>
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-[10px] leading-relaxed text-[var(--ink-muted)] sm:px-5">
        Keypad visual reference: your uploaded fx-991ES PLUS 2nd-edition photograph. The walkthrough remains an instructional simulation; please verify the actual key sequence on your calculator before relying on it in an exam.
      </div>
    </section>
  );
}
