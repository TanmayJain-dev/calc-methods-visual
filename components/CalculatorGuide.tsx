'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export type KeyId =
  | 'shift'
  | 'alpha'
  | 'replay'
  | 'replayUp'
  | 'replayDown'
  | 'replayLeft'
  | 'replayRight'
  | 'mode'
  | 'on'
  | 'calc'
  | 'integral'
  | 'inverse'
  | 'logbase'
  | 'fraction'
  | 'sqrt'
  | 'square'
  | 'power'
  | 'log'
  | 'ln'
  | 'neg'
  | 'dms'
  | 'hyp'
  | 'sin'
  | 'cos'
  | 'tan'
  | 'rcl'
  | 'eng'
  | 'lparen'
  | 'rparen'
  | 'sd'
  | 'memory'
  | 'n7'
  | 'n8'
  | 'n9'
  | 'del'
  | 'ac'
  | 'n4'
  | 'n5'
  | 'n6'
  | 'mul'
  | 'div'
  | 'n1'
  | 'n2'
  | 'n3'
  | 'plus'
  | 'minus'
  | 'n0'
  | 'dot'
  | 'comma'
  | 'ans'
  | 'equals';

interface KeyHotspot {
  id: KeyId;
  x: number;
  y: number;
  w: number;
  h: number;
  round?: boolean;
}

interface WalkStep {
  title: string;
  key: KeyId;
  detail: string;
  exprHtml: string;
  result?: string;
  angleMode?: 'R' | 'D';
  modBadge?: 'S' | 'A';
  group: string;
}

interface TopicCalcWorkflow {
  subtitle: string;
  equationLabel: string;
  examTrick: string;
  defaultAngle?: 'R' | 'D';
  steps: WalkStep[];
}

/**
 * Pixel-calibrated directly against public/calculators/casio-fx-991es-plus-2.png
 * (cropped official Casio fx-991ES PLUS 2nd Edition faceplate, 527x1101 px, aspect 0.4787).
 */
const CASIO_IMAGE = '/calculators/casio-fx-991es-plus-2.png';

const KEY_HOTSPOTS: KeyHotspot[] = [
  // Row 1: Control pills & 4-way REPLAY pad
  { id: 'shift', x: 14.3, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'alpha', x: 27.2, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'replay', x: 50.0, y: 42.1, w: 27.0, h: 10.6, round: true },
  { id: 'replayUp', x: 50.0, y: 38.4, w: 8.2, h: 3.8, round: true },
  { id: 'replayDown', x: 50.0, y: 45.7, w: 8.2, h: 3.8, round: true },
  { id: 'replayLeft', x: 39.8, y: 42.1, w: 8.2, h: 4.3, round: true },
  { id: 'replayRight', x: 60.2, y: 42.1, w: 8.2, h: 4.3, round: true },
  { id: 'mode', x: 72.1, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'on', x: 85.1, y: 38.6, w: 9.2, h: 4.1, round: true },

  // Row 2: CALC, Integral, Inverse, log_box
  { id: 'calc', x: 14.9, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'integral', x: 27.9, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'inverse', x: 72.1, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'logbase', x: 85.1, y: 46.5, w: 11.2, h: 3.7 },

  // Row 3: 6-column Scientific Row 1
  { id: 'fraction', x: 14.9, y: 52.35, w: 11.2, h: 3.7 },
  { id: 'sqrt', x: 28.8, y: 52.35, w: 11.2, h: 3.7 },
  { id: 'square', x: 42.8, y: 52.35, w: 11.2, h: 3.7 },
  { id: 'power', x: 56.8, y: 52.35, w: 11.2, h: 3.7 },
  { id: 'log', x: 70.8, y: 52.35, w: 11.2, h: 3.7 },
  { id: 'ln', x: 84.7, y: 52.35, w: 11.2, h: 3.7 },

  // Row 4: 6-column Scientific Row 2
  { id: 'neg', x: 14.9, y: 58.15, w: 11.2, h: 3.7 },
  { id: 'dms', x: 28.8, y: 58.15, w: 11.2, h: 3.7 },
  { id: 'hyp', x: 42.8, y: 58.15, w: 11.2, h: 3.7 },
  { id: 'sin', x: 56.8, y: 58.15, w: 11.2, h: 3.7 },
  { id: 'cos', x: 70.8, y: 58.15, w: 11.2, h: 3.7 },
  { id: 'tan', x: 84.7, y: 58.15, w: 11.2, h: 3.7 },

  // Row 5: 6-column Scientific Row 3
  { id: 'rcl', x: 14.9, y: 63.85, w: 11.2, h: 3.7 },
  { id: 'eng', x: 28.8, y: 63.85, w: 11.2, h: 3.7 },
  { id: 'lparen', x: 42.8, y: 63.85, w: 11.2, h: 3.7 },
  { id: 'rparen', x: 56.8, y: 63.85, w: 11.2, h: 3.7 },
  { id: 'sd', x: 70.8, y: 63.85, w: 11.2, h: 3.7 },
  { id: 'memory', x: 84.7, y: 63.85, w: 11.2, h: 3.7 },

  // Row 6: 5-column Numeric Row 1
  { id: 'n7', x: 16.8, y: 71.75, w: 13.8, h: 5.0 },
  { id: 'n8', x: 33.4, y: 71.75, w: 13.8, h: 5.0 },
  { id: 'n9', x: 50.0, y: 71.75, w: 13.8, h: 5.0 },
  { id: 'del', x: 66.6, y: 71.75, w: 13.8, h: 5.0 },
  { id: 'ac', x: 83.2, y: 71.75, w: 13.8, h: 5.0 },

  // Row 7: 5-column Numeric Row 2
  { id: 'n4', x: 16.8, y: 78.45, w: 13.8, h: 5.0 },
  { id: 'n5', x: 33.4, y: 78.45, w: 13.8, h: 5.0 },
  { id: 'n6', x: 50.0, y: 78.45, w: 13.8, h: 5.0 },
  { id: 'mul', x: 66.6, y: 78.45, w: 13.8, h: 5.0 },
  { id: 'div', x: 83.2, y: 78.45, w: 13.8, h: 5.0 },

  // Row 8: 5-column Numeric Row 3
  { id: 'n1', x: 16.8, y: 85.15, w: 13.8, h: 5.0 },
  { id: 'n2', x: 33.4, y: 85.15, w: 13.8, h: 5.0 },
  { id: 'n3', x: 50.0, y: 85.15, w: 13.8, h: 5.0 },
  { id: 'plus', x: 66.6, y: 85.15, w: 13.8, h: 5.0 },
  { id: 'minus', x: 83.2, y: 85.15, w: 13.8, h: 5.0 },

  // Row 9: 5-column Numeric Row 4
  { id: 'n0', x: 16.8, y: 91.85, w: 13.8, h: 5.0 },
  { id: 'dot', x: 33.4, y: 91.85, w: 13.8, h: 5.0 },
  { id: 'comma', x: 50.0, y: 91.85, w: 13.8, h: 5.0 },
  { id: 'ans', x: 66.6, y: 91.85, w: 13.8, h: 5.0 },
  { id: 'equals', x: 83.2, y: 91.85, w: 13.8, h: 5.0 },
];

export const KEY_LABELS: Record<KeyId, string> = {
  shift: 'SHIFT',
  alpha: 'ALPHA',
  replay: 'REPLAY',
  replayUp: '▲',
  replayDown: '▼',
  replayLeft: '◀',
  replayRight: '▶',
  mode: 'MODE',
  on: 'ON',
  calc: 'CALC',
  integral: '∫□',
  inverse: 'x⁻¹',
  logbase: 'log□(□)',
  fraction: '□/□',
  sqrt: '√□',
  square: 'x²',
  power: 'x^□',
  log: 'log',
  ln: 'ln',
  neg: '(−)',
  dms: '° ′ ″',
  hyp: 'hyp',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  rcl: 'RCL',
  eng: 'ENG',
  lparen: '(',
  rparen: ') [X]',
  sd: 'S⇔D',
  memory: 'M+',
  n7: '7',
  n8: '8',
  n9: '9',
  del: 'DEL',
  ac: 'AC',
  n4: '4',
  n5: '5',
  n6: '6',
  mul: '×',
  div: '÷',
  n1: '1',
  n2: '2',
  n3: '3',
  plus: '+',
  minus: '−',
  n0: '0',
  dot: '.',
  comma: '×10ˣ',
  ans: 'Ans',
  equals: '=',
};

const BISECTION_WORKFLOW: TopicCalcWorkflow = {
  subtitle: 'Type f(X) = X³ − 4X − 9 once, then test intervals cleanly using CALC.',
  equationLabel: 'f(x) = x³ − 4x − 9 = 0 on [2, 3]',
  examTrick: 'Never retype the polynomial 6 times! Press ALPHA → ) for X, then use CALC for every midpoint.',
  steps: [
    { group: '1. Clear', title: 'Reset workspace', key: 'ac', detail: 'Press AC to clear any old expression.', exprHtml: '▯' },
    { group: '2. Type f(X)', title: 'Activate ALPHA for X', key: 'alpha', detail: 'Tap ALPHA to enter pink variable mode.', exprHtml: '▯', modBadge: 'A' },
    { group: '2. Type f(X)', title: 'Insert X using ) key', key: 'rparen', detail: 'Press ) to type the variable X.', exprHtml: 'X▯' },
    { group: '2. Type f(X)', title: 'Open exponent box', key: 'power', detail: 'Press x^□ to move cursor into the exponent.', exprHtml: 'X<sup>▯</sup>' },
    { group: '2. Type f(X)', title: 'Enter power 3', key: 'n3', detail: 'Type 3 in the exponent.', exprHtml: 'X<sup>3▯</sup>' },
    { group: '2. Type f(X)', title: 'Exit superscript with ▶', key: 'replayRight', detail: 'Crucial: tap Right Arrow ▶ on Replay so − 4X does not stay in the exponent!', exprHtml: 'X<sup>3</sup>▯' },
    { group: '2. Type f(X)', title: 'Type minus sign', key: 'minus', detail: 'Press − on the keypad.', exprHtml: 'X<sup>3</sup>−▯' },
    { group: '2. Type f(X)', title: 'Type 4', key: 'n4', detail: 'Enter coefficient 4.', exprHtml: 'X<sup>3</sup>−4▯' },
    { group: '2. Type f(X)', title: 'Activate ALPHA', key: 'alpha', detail: 'Tap ALPHA before the next X.', exprHtml: 'X<sup>3</sup>−4▯', modBadge: 'A' },
    { group: '2. Type f(X)', title: 'Insert X', key: 'rparen', detail: 'Press ) to insert X.', exprHtml: 'X<sup>3</sup>−4X▯' },
    { group: '2. Type f(X)', title: 'Type − 9', key: 'minus', detail: 'Enter minus before the constant.', exprHtml: 'X<sup>3</sup>−4X−▯' },
    { group: '2. Type f(X)', title: 'Finish formula with 9', key: 'n9', detail: 'Your polynomial X³ − 4X − 9 is now saved!', exprHtml: 'X<sup>3</sup>−4X−9▯' },
    { group: '3. Find Bracket', title: 'Press CALC for x = 2', key: 'calc', detail: 'Calculator prompts X? so you can test x = 2.', exprHtml: 'X? _' },
    { group: '3. Find Bracket', title: 'Enter lower bound 2', key: 'n2', detail: 'Type 2 for the left endpoint.', exprHtml: 'X? 2' },
    { group: '3. Find Bracket', title: 'Evaluate f(2)', key: 'equals', detail: 'f(2) = −9 (negative). Note sign −.', exprHtml: 'X<sup>3</sup>−4X−9', result: '−9' },
    { group: '3. Find Bracket', title: 'Press CALC for x = 3', key: 'calc', detail: 'Press CALC again to test x = 3 without retyping!', exprHtml: 'X? 2' },
    { group: '3. Find Bracket', title: 'Enter upper bound 3', key: 'n3', detail: 'Type 3 for the right endpoint.', exprHtml: 'X? 3' },
    { group: '3. Find Bracket', title: 'Evaluate f(3)', key: 'equals', detail: 'f(3) = +6 (positive). Root lies in [2, 3]!', exprHtml: 'X<sup>3</sup>−4X−9', result: '6' },
    { group: '4. Iter 1 (m=2.5)', title: 'Press CALC for midpoint', key: 'calc', detail: 'Midpoint m₁ = (2+3)/2 = 2.5.', exprHtml: 'X? 3' },
    { group: '4. Iter 1 (m=2.5)', title: 'Type 2', key: 'n2', detail: 'Enter integer part 2.', exprHtml: 'X? 2' },
    { group: '4. Iter 1 (m=2.5)', title: 'Type decimal point', key: 'dot', detail: 'Enter decimal point.', exprHtml: 'X? 2.' },
    { group: '4. Iter 1 (m=2.5)', title: 'Type 5', key: 'n5', detail: 'Midpoint 2.5 ready.', exprHtml: 'X? 2.5' },
    { group: '4. Iter 1 (m=2.5)', title: 'Evaluate f(2.5)', key: 'equals', detail: 'Press = → −27/8 (fraction mode). Tap S⇔D next for decimal!', exprHtml: 'X<sup>3</sup>−4X−9', result: '−27/8' },
    { group: '4. Iter 1 (m=2.5)', title: 'Convert to decimal', key: 'sd', detail: 'S⇔D reveals −3.375 (< 0). Keep opposite-sign bracket [2.5, 3] and repeat CALC!', exprHtml: 'X<sup>3</sup>−4X−9', result: '−3.375' },
  ],
};

const NEWTON_WORKFLOW: TopicCalcWorkflow = {
  subtitle: 'Use the Ans self-loop trick to compute x₁, x₂, x₃ in 5 seconds.',
  equationLabel: 'f(x) = x³ − 4x − 9,  f′(x) = 3x² − 4,  x₀ = 2.5',
  examTrick: 'Type x₀ = first so Ans holds x₀, enter Ans − f(Ans) ÷ f′(Ans), then just tap = repeatedly!',
  steps: [
    { group: '1. Store x₀', title: 'Clear screen', key: 'ac', detail: 'Press AC first.', exprHtml: '▯' },
    { group: '1. Store x₀', title: 'Type 2', key: 'n2', detail: 'Enter initial guess x₀ = 2.5.', exprHtml: '2▯' },
    { group: '1. Store x₀', title: 'Decimal', key: 'dot', detail: 'Type decimal point.', exprHtml: '2.▯' },
    { group: '1. Store x₀', title: 'Type 5', key: 'n5', detail: 'Complete 2.5.', exprHtml: '2.5▯' },
    { group: '1. Store x₀', title: 'Lock x₀ into Ans', key: 'equals', detail: 'Press = so Ans = 2.5.', exprHtml: '2.5', result: '2.5' },
    { group: '2. Build Loop', title: 'Insert Ans', key: 'ans', detail: 'Start formula with xₙ (Ans).', exprHtml: 'Ans▯' },
    { group: '2. Build Loop', title: 'Minus fraction', key: 'minus', detail: 'Subtract f(Ans)/f′(Ans).', exprHtml: 'Ans−▯' },
    { group: '2. Build Loop', title: 'Open fraction □/□', key: 'fraction', detail: 'Fraction template keeps numerator & denominator crystal clear.', exprHtml: 'Ans−[▯/□]' },
    { group: '2. Build Loop', title: 'Insert Ans³', key: 'ans', detail: 'Numerator starts with Ans.', exprHtml: 'Ans−[Ans▯/□]' },
    { group: '2. Build Loop', title: 'Open power x^□', key: 'power', detail: 'Add exponent box.', exprHtml: 'Ans−[Ans<sup>▯</sup>/□]' },
    { group: '2. Build Loop', title: 'Power 3', key: 'n3', detail: 'Enter 3.', exprHtml: 'Ans−[Ans<sup>3▯</sup>/□]' },
    { group: '2. Build Loop', title: 'Exit superscript with ▶', key: 'replayRight', detail: 'Tap ▶ to leave the superscript!', exprHtml: 'Ans−[Ans<sup>3</sup>▯/□]' },
    { group: '2. Build Loop', title: 'Complete numerator −4Ans−9', key: 'minus', detail: 'Enter − 4 Ans − 9.', exprHtml: 'Ans−[(Ans<sup>3</sup>−4Ans−9)/□]' },
    { group: '2. Build Loop', title: 'Move down to denominator ▼', key: 'replayDown', detail: 'Press ▼ on Replay to drop into f′(Ans).', exprHtml: 'Ans−[(Ans<sup>3</sup>−4Ans−9)/3Ans<sup>2</sup>−4]' },
    { group: '3. Iterate', title: 'Get x₁', key: 'equals', detail: 'x₁ = 2.7288... (press S⇔D if fraction shows).', exprHtml: 'Ans−f(Ans)/f′(Ans)', result: '2.72881' },
    { group: '3. Iterate', title: 'Get x₂ (just press =)', key: 'equals', detail: 'Ans auto-updates to x₁! One press gives x₂ = 2.7068.', exprHtml: 'Ans−f(Ans)/f′(Ans)', result: '2.70680' },
    { group: '3. Iterate', title: 'Get x₃ (converged!)', key: 'equals', detail: 'x₃ = 2.70653 → root accurate to 4 decimal places!', exprHtml: 'Ans−f(Ans)/f′(Ans)', result: '2.70653' },
  ],
};

const SECANT_WORKFLOW: TopicCalcWorkflow = {
  subtitle: 'Switch to Radians if trig appears, then evaluate f(x) and secant update accurately.',
  equationLabel: 'f(x) = x·sin(x) − 3·cos(x) = 0 (Radians Mode!)',
  examTrick: 'Always verify the small R icon at the top of your LCD before typing sin/cos/tan in numerical methods.',
  defaultAngle: 'R',
  steps: [
    { group: '1. Radians Check', title: 'Open Setup', key: 'shift', detail: 'Press SHIFT before MODE SETUP.', exprHtml: '▯', modBadge: 'S', angleMode: 'D' },
    { group: '1. Radians Check', title: 'Select SETUP menu', key: 'mode', detail: 'Menu shows 3:Deg 4:Rad.', exprHtml: '1:MthIO 4:Rad', modBadge: 'S', angleMode: 'D' },
    { group: '1. Radians Check', title: 'Switch to 4:Rad', key: 'n4', detail: 'Press 4 → notice small R indicator turns on!', exprHtml: '▯', angleMode: 'R' },
    { group: '2. Test f(X)', title: 'Enter ALPHA for X', key: 'alpha', detail: 'Prepare X·sin(X) − 3·cos(X).', exprHtml: '▯', modBadge: 'A', angleMode: 'R' },
    { group: '2. Test f(X)', title: 'Insert X', key: 'rparen', detail: 'Press ) for X.', exprHtml: 'X▯', angleMode: 'R' },
    { group: '2. Test f(X)', title: 'Open sin(', key: 'sin', detail: 'Calculator opens sin( automatically.', exprHtml: 'Xsin(▯', angleMode: 'R' },
    { group: '2. Test f(X)', title: 'Close argument & finish', key: 'rparen', detail: 'Type X ) − 3 cos( X ) before pressing CALC.', exprHtml: 'Xsin(X)−3cos(X)', angleMode: 'R' },
    { group: '3. Secant Eval', title: 'Use CALC at x₁ = 1.2', key: 'calc', detail: 'Type 1.2 then = to compute f(1.2) = 0.0315.', exprHtml: 'Xsin(X)−3cos(X)', result: '0.03148', angleMode: 'R' },
  ],
};

const INTEGRATION_WORKFLOW: TopicCalcWorkflow = {
  subtitle: 'Auto-generate the entire y₀..yₙ table via TABLE mode + verify ∫ directly!',
  equationLabel: '∫₀¹ 1 / (1 + x²) dx  with n = 4 (h = 0.25)',
  examTrick: 'Use MODE → 7: TABLE with Step = h to copy the full table in seconds, then check your final sum with the ∫□ key!',
  steps: [
    { group: '1. Table Mode', title: 'Press MODE', key: 'mode', detail: 'Open calculator modes menu.', exprHtml: '1:COMP  7:TABLE' },
    { group: '1. Table Mode', title: 'Choose 7: TABLE', key: 'n7', detail: 'Calculator prompts f(X)=.', exprHtml: 'f(X)= ▯' },
    { group: '1. Table Mode', title: 'Open fraction □/□', key: 'fraction', detail: 'Build 1 / (1 + X²).', exprHtml: 'f(X)= [▯/□]' },
    { group: '1. Table Mode', title: 'Type 1 ÷ (1 + X²)', key: 'n1', detail: 'Press 1, ▼ down arrow, 1 + ALPHA ) x² =.', exprHtml: 'f(X)= 1/(1+X²)' },
    { group: '1. Table Mode', title: 'Confirm bounds 0, 1, Step 0.25', key: 'equals', detail: 'Enter Start=0 =, End=1 =, Step=0.25 = → reads all y₀..y₄ values!', exprHtml: 'X=0 → 1 | 0.25 → 0.9412', result: 'TABLE READY' },
    { group: '2. Verify Integral', title: 'Return to 1: COMP mode', key: 'mode', detail: 'Press MODE → 1, then press ∫□ to cross-check exact area!', exprHtml: '∫₀¹ 1/(1+X²) dx', angleMode: 'R' },
    { group: '2. Verify Integral', title: 'Use ∫□ template', key: 'integral', detail: 'Enter integrand 1/(1+X²) and limits 0 to 1, then =.', exprHtml: '∫₀¹ (1/(1+X²))dx', result: '0.785398' },
  ],
};

const WORKFLOW_BY_TOPIC: Record<string, TopicCalcWorkflow> = {
  bisection: BISECTION_WORKFLOW,
  'newton-raphson': NEWTON_WORKFLOW,
  secant: SECANT_WORKFLOW,
  'simpson-newton-cotes': INTEGRATION_WORKFLOW,
  romberg: INTEGRATION_WORKFLOW,
  'gauss-quadrature': INTEGRATION_WORKFLOW,
};

export function hasCalculatorGuide(topicId: string): boolean {
  return topicId in WORKFLOW_BY_TOPIC;
}

export function getCalculatorSubtitle(topicId: string): string {
  return (
    WORKFLOW_BY_TOPIC[topicId]?.subtitle ||
    'Step-by-step Casio fx-991ES PLUS (2nd Ed.) keystrokes.'
  );
}

/**
 * Interactive Casio fx-991ES PLUS (2nd Edition) hardware + Natural-V.P.A.M. LCD walkthrough.
 */
export function CalculatorGuide({ topicId }: { topicId: string }) {
  const workflow = WORKFLOW_BY_TOPIC[topicId];
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setAutoPlay(false);
  }, [topicId]);

  const steps = workflow?.steps ?? [];
  const safeIdx = Math.min(stepIdx, Math.max(steps.length - 1, 0));
  const step = steps[safeIdx];

  useEffect(() => {
    if (!autoPlay || steps.length === 0) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= steps.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [autoPlay, steps.length]);

  const groups = useMemo(() => {
    const out: string[] = [];
    for (const s of steps) {
      if (!out.includes(s.group)) out.push(s.group);
    }
    return out;
  }, [steps]);

  if (!workflow || !step) return null;

  const angleMode = step.angleMode || workflow.defaultAngle || 'D';

  const handleKeyTap = (id: KeyId) => {
    if (id === step.key && safeIdx < steps.length - 1) {
      setAutoPlay(false);
      setStepIdx((prev) => prev + 1);
    } else if (id === 'ac') {
      setAutoPlay(false);
      setStepIdx(0);
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-grotesk text-sm sm:text-base font-bold text-[var(--ink-primary)]">
              Casio fx-991ES PLUS (2nd Edition)
            </h4>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent)]">
              Official Layout
            </span>
          </div>
          <p className="mt-0.5 text-xs sm:text-sm text-[var(--ink-muted)]">
            {workflow.subtitle}
          </p>
        </div>

        <span className="font-mono text-xs font-semibold text-[var(--converged)] bg-[var(--converged-soft)] border border-[var(--converged-border)] px-2.5 py-1 rounded-md">
          {workflow.equationLabel}
        </span>
      </div>

      {/* Main Responsive Two-Column Workbench (Stacked cleanly on phones, Side-by-Side on md+) */}
      <div className="grid grid-cols-1 md:grid-cols-[235px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)] gap-5 p-4 sm:p-5 items-start">
        {/* Left: Pixel-Calibrated Physical Calculator */}
        <div className="mx-auto w-full max-w-[235px] lg:max-w-[260px] shrink-0 space-y-2">
          <div className="relative aspect-[527/1101] w-full select-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]">
            <img
              src={CASIO_IMAGE}
              alt="Casio fx-991ES PLUS 2nd Edition scientific calculator"
              className="absolute inset-0 h-full w-full object-fill pointer-events-none"
              draggable={false}
            />

            {/* Authentic Dot-Matrix LCD Overlay inside hardware screen frame */}
            <div
              className="pointer-events-none absolute left-[11.2%] top-[16.3%] w-[77.6%] h-[13.7%] rounded-[3px] flex flex-col justify-between px-[5%] py-[3.5%] text-[#1d2b1f] overflow-hidden"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(29,43,31,0.06) 0.5px, transparent 0.5px)',
                backgroundSize: '3px 3px',
              }}
            >
              {/* Status Bar */}
              <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono font-bold tracking-wider leading-none opacity-85">
                <div className="flex items-center gap-1">
                  {step.modBadge && (
                    <span className="bg-[#1d2b1f] text-[#cfe3e4] px-[3px] py-[0.5px] rounded-[1px] text-[7.5px]">
                      {step.modBadge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="border border-[#1d2b1f]/70 px-[3px] leading-tight text-[7.5px]">
                    {angleMode}
                  </span>
                  <span>Math</span>
                </div>
              </div>

              {/* Textbook Input Expression */}
              <div
                className="font-mono text-[10.5px] sm:text-[12px] font-semibold leading-snug tracking-tight truncate"
                dangerouslySetInnerHTML={{ __html: step.exprHtml }}
              />

              {/* Right-Aligned Evaluation Output */}
              <div className="text-right font-mono text-[12px] sm:text-[14px] font-bold leading-none tabular-nums min-h-[14px]">
                {step.result ?? ''}
              </div>
            </div>

            {/* Pixel-Accurate Button Hotspots (Interactive!) */}
            {KEY_HOTSPOTS.map((k) => {
              const isTarget = step.key === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => handleKeyTap(k.id)}
                  title={
                    isTarget
                      ? `Press ${KEY_LABELS[k.id]} (Next Step)`
                      : KEY_LABELS[k.id]
                  }
                  aria-label={`Calculator key ${KEY_LABELS[k.id]}`}
                  className={`absolute transition-all duration-150 ${
                    k.round ? 'rounded-full' : 'rounded-[6px]'
                  } ${
                    isTarget
                      ? 'z-20 border-2 border-amber-300 bg-orange-500/45 shadow-[0_0_0_3px_rgba(249,115,22,0.45),0_0_18px_rgba(249,115,22,0.85)] animate-pulse cursor-pointer scale-[1.03]'
                      : 'z-10 border border-transparent hover:border-white/25 hover:bg-white/10 cursor-pointer'
                  }`}
                  style={{
                    left: `${k.x - k.w / 2}%`,
                    top: `${k.y - k.h / 2}%`,
                    width: `${k.w}%`,
                    height: `${k.h}%`,
                  }}
                />
              );
            })}
          </div>

          <p className="text-center text-[11px] font-mono text-[var(--ink-muted)]">
            Tip: Tap the glowing button directly on the calculator!
          </p>
        </div>

        {/* Right: Step Instructions, Key Sequence Strip & Controls */}
        <div className="min-w-0 space-y-4">
          {/* Exam Power Trick Callout */}
          <div className="rounded-lg border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-3.5 py-2.5 flex items-start gap-2.5 text-xs sm:text-[13px] text-[var(--ink-primary)]">
            <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              <strong className="font-semibold">Exam Shortcut:</strong> {workflow.examTrick}
            </span>
          </div>

          {/* Current Action Card */}
          <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-elevated)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                Step {safeIdx + 1} / {steps.length} &middot; {step.group}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1 font-mono text-xs font-bold text-[var(--accent-ink)] shadow-xs">
                Press: {KEY_LABELS[step.key]}
              </span>
            </div>

            <div className="space-y-1.5">
              <h5 className="font-grotesk text-base sm:text-lg font-bold text-[var(--ink-primary)]">
                {step.title}
              </h5>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {step.detail}
              </p>
            </div>

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                disabled={safeIdx === 0}
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev key
              </button>

              <button
                type="button"
                disabled={safeIdx >= steps.length - 1}
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Next key
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (safeIdx >= steps.length - 1 && !autoPlay) {
                    setStepIdx(0);
                    setAutoPlay(true);
                  } else {
                    setAutoPlay((p) => !p);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--accent)] transition-colors"
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {autoPlay ? 'Pause' : 'Auto play'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx(0);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors ml-auto"
                title="Reset keystrokes"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Phase Jump Pills & Clickable Key Timeline */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {groups.map((g) => {
                const firstIdx = steps.findIndex((s) => s.group === g);
                const isActiveGroup = step.group === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setStepIdx(firstIdx);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors ${
                      isActiveGroup
                        ? 'bg-[var(--ink-primary)] text-[var(--bg-workspace)]'
                        : 'bg-[var(--bg-elevated)] border border-[var(--border-main)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5 p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              {steps.map((s, idx) => {
                const current = idx === safeIdx;
                const done = idx < safeIdx;
                return (
                  <button
                    key={`${s.key}-${idx}`}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setStepIdx(idx);
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-mono font-semibold transition-all ${
                      current
                        ? 'bg-orange-500 text-white ring-2 ring-orange-400/50 scale-105'
                        : done
                        ? 'bg-[var(--converged-soft)] text-[var(--converged)] border border-[var(--converged-border)]'
                        : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--border-subtle)] hover:border-[var(--ink-muted)]'
                    }`}
                  >
                    {KEY_LABELS[s.key]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
