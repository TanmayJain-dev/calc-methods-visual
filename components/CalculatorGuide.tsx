'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

export type CalcModelId =
  | 'fx-991es-plus-2'
  | 'fx-991es-plus-1'
  | 'fx-991ex'
  | 'fx-991cw'
  | 'fx-991ms-2';

export type KeyId =
  | 'shift'
  | 'alpha'
  | 'replay'
  | 'replayUp'
  | 'replayDown'
  | 'replayLeft'
  | 'replayRight'
  | 'ok'
  | 'mode'
  | 'on'
  | 'home'
  | 'settings'
  | 'back'
  | 'optn'
  | 'calc'
  | 'integral'
  | 'inverse'
  | 'logbase'
  | 'xvar'
  | 'variable'
  | 'catalog'
  | 'tools'
  | 'constBtn'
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
  | 'commaSep'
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
  | 'format'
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
  modelNote: string;
  defaultAngle?: 'R' | 'D';
  steps: WalkStep[];
}

interface CalcModelSpec {
  id: CalcModelId;
  shortName: string;
  fullName: string;
  tagline: string;
  image: string;
  aspect: string;
  lcd: { left: number; top: number; width: number; height: number; twoLine?: boolean };
  diffBadge: string;
  hotspots: KeyHotspot[];
}

const KEY_LABELS: Record<KeyId, string> = {
  shift: 'SHIFT',
  alpha: 'ALPHA',
  replay: 'REPLAY',
  replayUp: '▲',
  replayDown: '▼',
  replayLeft: '◀',
  replayRight: '▶',
  ok: 'OK',
  mode: 'MODE / MENU',
  on: 'ON',
  home: 'HOME 🏠',
  settings: 'SETTINGS',
  back: 'BACK ↶',
  optn: 'OPTN',
  calc: 'CALC',
  integral: '∫□',
  inverse: 'x⁻¹',
  logbase: 'log□(□)',
  xvar: 'x',
  variable: 'VARIABLE',
  catalog: 'CATALOG',
  tools: 'TOOLS',
  constBtn: 'CONST',
  fraction: '□/□ (a b/c)',
  sqrt: '√□',
  square: 'x²',
  power: 'x^□ / ^',
  log: 'log',
  ln: 'ln',
  neg: '(−)',
  dms: '° ′ ″',
  hyp: 'hyp',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  rcl: 'RCL / STO',
  eng: 'ENG',
  lparen: '(',
  rparen: ') [X]',
  sd: 'S⇔D',
  commaSep: ',',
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
  format: 'FORMAT',
  equals: '= / EXE',
};

/** Helper to map uniform 6-column and 5-column rows without repeating coordinates. */
function mapGridRow(
  ids: KeyId[],
  xs: number[],
  y: number,
  w: number,
  h: number,
  round = false
): KeyHotspot[] {
  return ids.map((id, i) => ({ id, x: xs[i], y, w, h, round }));
}

const ES2_XS6 = [14.9, 28.8, 42.8, 56.8, 70.8, 84.7];
const ES2_XS5 = [16.8, 33.4, 50.0, 66.6, 83.2];

const ES2_HOTSPOTS: KeyHotspot[] = [
  { id: 'shift', x: 14.3, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'alpha', x: 27.2, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'replayUp', x: 50.0, y: 38.4, w: 8.2, h: 3.8, round: true },
  { id: 'replayDown', x: 50.0, y: 45.7, w: 8.2, h: 3.8, round: true },
  { id: 'replayLeft', x: 39.8, y: 42.1, w: 8.2, h: 4.3, round: true },
  { id: 'replayRight', x: 60.2, y: 42.1, w: 8.2, h: 4.3, round: true },
  { id: 'mode', x: 72.1, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'on', x: 85.1, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'calc', x: 14.9, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'integral', x: 27.9, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'inverse', x: 72.1, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'logbase', x: 85.1, y: 46.5, w: 11.2, h: 3.7 },
  ...mapGridRow(['fraction', 'sqrt', 'square', 'power', 'log', 'ln'], ES2_XS6, 52.35, 11.2, 3.7),
  ...mapGridRow(['neg', 'dms', 'hyp', 'sin', 'cos', 'tan'], ES2_XS6, 58.15, 11.2, 3.7),
  ...mapGridRow(['rcl', 'eng', 'lparen', 'rparen', 'sd', 'memory'], ES2_XS6, 63.85, 11.2, 3.7),
  ...mapGridRow(['n7', 'n8', 'n9', 'del', 'ac'], ES2_XS5, 71.75, 13.8, 5.0),
  ...mapGridRow(['n4', 'n5', 'n6', 'mul', 'div'], ES2_XS5, 78.45, 13.8, 5.0),
  ...mapGridRow(['n1', 'n2', 'n3', 'plus', 'minus'], ES2_XS5, 85.15, 13.8, 5.0),
  ...mapGridRow(['n0', 'dot', 'comma', 'ans', 'equals'], ES2_XS5, 91.85, 13.8, 5.0),
];

const ES1_XS6 = [15.0, 28.5, 42.3, 55.8, 69.5, 82.8];
const ES1_XS5 = [16.2, 32.8, 49.5, 66.2, 82.8];

const ES1_HOTSPOTS: KeyHotspot[] = [
  { id: 'shift', x: 14.5, y: 36.8, w: 9.8, h: 4.3, round: true },
  { id: 'alpha', x: 27.5, y: 36.8, w: 9.8, h: 4.3, round: true },
  { id: 'replayUp', x: 49.5, y: 36.8, w: 8.6, h: 3.8, round: true },
  { id: 'replayDown', x: 49.5, y: 44.3, w: 8.6, h: 3.8, round: true },
  { id: 'replayLeft', x: 40.5, y: 40.5, w: 8.6, h: 4.4, round: true },
  { id: 'replayRight', x: 58.5, y: 40.5, w: 8.6, h: 4.4, round: true },
  { id: 'mode', x: 69.5, y: 36.8, w: 9.8, h: 4.3, round: true },
  { id: 'on', x: 82.5, y: 36.8, w: 9.8, h: 4.3, round: true },
  { id: 'calc', x: 14.5, y: 45.6, w: 11.4, h: 3.8 },
  { id: 'integral', x: 27.8, y: 45.6, w: 11.4, h: 3.8 },
  { id: 'inverse', x: 70.0, y: 45.6, w: 11.4, h: 3.8 },
  { id: 'logbase', x: 82.5, y: 45.6, w: 11.4, h: 3.8 },
  ...mapGridRow(['fraction', 'sqrt', 'square', 'power', 'log', 'ln'], ES1_XS6, 51.4, 11.4, 3.8),
  ...mapGridRow(['neg', 'dms', 'hyp', 'sin', 'cos', 'tan'], ES1_XS6, 57.2, 11.4, 3.8),
  ...mapGridRow(['rcl', 'eng', 'lparen', 'rparen', 'sd', 'memory'], ES1_XS6, 63.0, 11.4, 3.8),
  ...mapGridRow(['n7', 'n8', 'n9', 'del', 'ac'], ES1_XS5, 69.5, 13.8, 5.2, true),
  ...mapGridRow(['n4', 'n5', 'n6', 'mul', 'div'], ES1_XS5, 76.2, 13.8, 5.2, true),
  ...mapGridRow(['n1', 'n2', 'n3', 'plus', 'minus'], ES1_XS5, 83.0, 13.8, 5.2, true),
  ...mapGridRow(['n0', 'dot', 'comma', 'ans', 'equals'], ES1_XS5, 89.6, 13.8, 5.2, true),
];

const EX_XS6 = [14.5, 28.6, 42.8, 57.0, 71.2, 85.4];
const EX_XS5 = [16.2, 33.1, 50.0, 66.8, 83.8];

const EX_HOTSPOTS: KeyHotspot[] = [
  { id: 'shift', x: 13.8, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'alpha', x: 26.2, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'replayUp', x: 49.8, y: 37.8, w: 8.4, h: 3.8, round: true },
  { id: 'replayDown', x: 49.8, y: 45.2, w: 8.4, h: 3.8, round: true },
  { id: 'replayLeft', x: 40.0, y: 41.5, w: 8.4, h: 4.3, round: true },
  { id: 'replayRight', x: 59.6, y: 41.5, w: 8.4, h: 4.3, round: true },
  { id: 'mode', x: 73.5, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'on', x: 86.2, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'optn', x: 14.2, y: 47.0, w: 11.4, h: 3.8 },
  { id: 'calc', x: 27.6, y: 47.0, w: 11.4, h: 3.8 },
  { id: 'integral', x: 72.0, y: 47.0, w: 11.4, h: 3.8 },
  { id: 'xvar', x: 85.5, y: 47.0, w: 11.4, h: 3.8 },
  ...mapGridRow(['fraction', 'sqrt', 'square', 'power', 'logbase', 'ln'], EX_XS6, 52.7, 11.4, 3.8),
  ...mapGridRow(['neg', 'dms', 'inverse', 'sin', 'cos', 'tan'], EX_XS6, 58.4, 11.4, 3.8),
  ...mapGridRow(['rcl', 'eng', 'lparen', 'rparen', 'sd', 'memory'], EX_XS6, 64.0, 11.4, 3.8),
  ...mapGridRow(['n7', 'n8', 'n9', 'del', 'ac'], EX_XS5, 71.8, 14.2, 5.0),
  ...mapGridRow(['n4', 'n5', 'n6', 'mul', 'div'], EX_XS5, 78.3, 14.2, 5.0),
  ...mapGridRow(['n1', 'n2', 'n3', 'plus', 'minus'], EX_XS5, 84.9, 14.2, 5.0),
  ...mapGridRow(['n0', 'dot', 'comma', 'ans', 'equals'], EX_XS5, 91.5, 14.2, 5.0),
];

const CW_XS6 = [13.5, 28.0, 42.5, 57.0, 71.5, 86.2];
const CW_XS5 = [14.5, 32.2, 50.0, 67.6, 85.4];

const CW_HOTSPOTS: KeyHotspot[] = [
  { id: 'on', x: 13.5, y: 38.2, w: 10.6, h: 4.8, round: true },
  { id: 'home', x: 28.0, y: 38.2, w: 10.6, h: 4.8, round: true },
  { id: 'settings', x: 13.5, y: 45.2, w: 10.6, h: 4.8, round: true },
  { id: 'back', x: 28.0, y: 45.2, w: 10.6, h: 4.8, round: true },
  { id: 'replayUp', x: 56.6, y: 39.2, w: 10.6, h: 4.8, round: true },
  { id: 'replayLeft', x: 42.2, y: 45.2, w: 10.6, h: 4.8, round: true },
  { id: 'ok', x: 56.6, y: 45.2, w: 10.6, h: 4.8, round: true },
  { id: 'replayRight', x: 71.0, y: 45.2, w: 10.6, h: 4.8, round: true },
  { id: 'replayDown', x: 56.6, y: 51.3, w: 10.6, h: 4.8, round: true },
  { id: 'shift', x: 13.5, y: 52.3, w: 10.6, h: 4.8, round: true },
  { id: 'variable', x: 28.0, y: 52.3, w: 10.6, h: 4.8, round: true },
  { id: 'catalog', x: 71.6, y: 52.3, w: 10.6, h: 4.8, round: true },
  { id: 'tools', x: 86.2, y: 52.3, w: 10.6, h: 4.8, round: true },
  ...mapGridRow(['xvar', 'fraction', 'sqrt', 'power', 'square', 'logbase'], CW_XS6, 58.3, 10.6, 4.6, true),
  ...mapGridRow(['ans', 'sin', 'cos', 'tan', 'lparen', 'rparen'], CW_XS6, 64.3, 10.6, 4.6, true),
  ...mapGridRow(['n7', 'n8', 'n9', 'del', 'ac'], CW_XS5, 71.4, 13.6, 5.5, true),
  ...mapGridRow(['n4', 'n5', 'n6', 'mul', 'div'], CW_XS5, 78.3, 13.6, 5.5, true),
  ...mapGridRow(['n1', 'n2', 'n3', 'plus', 'minus'], CW_XS5, 85.1, 13.6, 5.5, true),
  ...mapGridRow(['n0', 'dot', 'comma', 'format', 'equals'], CW_XS5, 92.0, 13.6, 5.5, true),
];

const MS2_HOTSPOTS: KeyHotspot[] = [
  { id: 'shift', x: 14.2, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'alpha', x: 27.2, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'replayUp', x: 50.0, y: 38.4, w: 8.2, h: 3.8, round: true },
  { id: 'replayDown', x: 50.0, y: 45.7, w: 8.2, h: 3.8, round: true },
  { id: 'replayLeft', x: 39.8, y: 42.1, w: 8.2, h: 4.3, round: true },
  { id: 'replayRight', x: 60.2, y: 42.1, w: 8.2, h: 4.3, round: true },
  { id: 'mode', x: 72.1, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'on', x: 85.1, y: 38.6, w: 9.2, h: 4.1, round: true },
  { id: 'calc', x: 14.9, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'integral', x: 27.9, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'inverse', x: 72.1, y: 46.5, w: 11.2, h: 3.7 },
  { id: 'constBtn', x: 85.1, y: 46.5, w: 11.2, h: 3.7 },
  ...mapGridRow(['fraction', 'sqrt', 'square', 'power', 'log', 'ln'], ES2_XS6, 52.35, 11.2, 3.7),
  ...mapGridRow(['neg', 'dms', 'hyp', 'sin', 'cos', 'tan'], ES2_XS6, 58.15, 11.2, 3.7),
  ...mapGridRow(['rcl', 'eng', 'lparen', 'rparen', 'commaSep', 'memory'], ES2_XS6, 63.85, 11.2, 3.7),
  ...mapGridRow(['n7', 'n8', 'n9', 'del', 'ac'], ES2_XS5, 71.75, 13.8, 5.0),
  ...mapGridRow(['n4', 'n5', 'n6', 'mul', 'div'], ES2_XS5, 78.45, 13.8, 5.0),
  ...mapGridRow(['n1', 'n2', 'n3', 'plus', 'minus'], ES2_XS5, 85.15, 13.8, 5.0),
  ...mapGridRow(['n0', 'dot', 'comma', 'ans', 'equals'], ES2_XS5, 91.85, 13.8, 5.0),
];

export const CALCULATOR_MODELS: CalcModelSpec[] = [
  {
    id: 'fx-991es-plus-2',
    shortName: '991ES PLUS (2nd Ed)',
    fullName: 'Casio fx-991ES PLUS 2nd Edition',
    tagline: 'Most common college exam model • Natural Display + CALC + MODE 7 Table',
    image: '/calculators/casio-fx-991es-plus-2.png',
    aspect: '527 / 1101',
    lcd: { left: 11.2, top: 16.3, width: 77.6, height: 13.7 },
    diffBadge: 'ALPHA+) for X • CALC • S⇔D',
    hotspots: ES2_HOTSPOTS,
  },
  {
    id: 'fx-991es-plus-1',
    shortName: '991ES PLUS (1st Ed)',
    fullName: 'Casio fx-991ES PLUS 1st Edition (Silver)',
    tagline: 'Silver body, orange DEL/AC • Identical key logic to 2nd Edition',
    image: '/calculators/casio-fx-991es-plus-1.png',
    aspect: '477 / 963',
    lcd: { left: 13.0, top: 15.0, width: 74.0, height: 14.0 },
    diffBadge: 'Silver ES • ALPHA+) for X • S⇔D',
    hotspots: ES1_HOTSPOTS,
  },
  {
    id: 'fx-991ex',
    shortName: '991EX ClassWiz',
    fullName: 'Casio fx-991EX ClassWiz',
    tagline: 'Dedicated x key (no ALPHA needed!) + MENU 9 Table + blue DEL/AC',
    image: '/calculators/casio-fx-991ex.png',
    aspect: '529 / 1124',
    lcd: { left: 10.6, top: 15.4, width: 78.8, height: 14.0 },
    diffBadge: 'Dedicated x key • MENU 9 Table',
    hotspots: EX_HOTSPOTS,
  },
  {
    id: 'fx-991cw',
    shortName: '991CW (ClassWiz 2nd)',
    fullName: 'Casio fx-991CW ClassWiz (New Round Keys)',
    tagline: 'Uses HOME 🏠, EXE (=), TOOLS & FORMAT instead of S⇔D / CALC',
    image: '/calculators/casio-fx-991cw.png',
    aspect: '905 / 1900',
    lcd: { left: 10.4, top: 15.6, width: 79.2, height: 13.7 },
    diffBadge: 'HOME + TOOLS • EXE • FORMAT→Dec',
    hotspots: CW_HOTSPOTS,
  },
  {
    id: 'fx-991ms-2',
    shortName: '991MS (2nd Ed)',
    fullName: 'Casio fx-991MS 2nd Edition (S-V.P.A.M.)',
    tagline: '2-Line S-V.P.A.M. • Uses ^ caret & prints direct decimals (no S⇔D, no Table)',
    image: '/calculators/casio-fx-991ms-2.png',
    aspect: '545 / 1140',
    lcd: { left: 10.6, top: 16.6, width: 78.8, height: 12.8, twoLine: true },
    diffBadge: 'Inline ^ • Direct Decimal • Comma ∫',
    hotspots: MS2_HOTSPOTS,
  },
];

function getWorkflow(topicId: string, model: CalcModelId): TopicCalcWorkflow | null {
  const isEX = model === 'fx-991ex';
  const isCW = model === 'fx-991cw';
  const isMS = model === 'fx-991ms-2';

  if (topicId === 'bisection') {
    if (isCW) {
      return {
        subtitle: '991CW has no CALC key — use HOME → Table + direct x input to test midpoints in 5 seconds!',
        equationLabel: 'f(x) = x³ − 4x − 9 = 0 on [2, 3]',
        examTrick: 'On fx-991CW, open HOME → Table, define f(x) under TOOLS, then just type any midpoint right into column x and hit EXE!',
        modelNote: 'New CW model uses circular x key, EXE instead of =, and TOOLS → Define f(x) instead of CALC.',
        steps: [
          { group: '1. Open Table', title: 'Press HOME 🏠', key: 'home', detail: 'fx-991CW uses menus under HOME instead of a MODE button.', exprHtml: 'Select app: Calculate / Table' },
          { group: '1. Open Table', title: 'Move right to Table ▶', key: 'replayRight', detail: 'Highlight Table icon in the grid.', exprHtml: '[Table] highlighted' },
          { group: '1. Open Table', title: 'Confirm with OK', key: 'ok', detail: 'Open the Table workspace.', exprHtml: 'x | f(x) table' },
          { group: '2. Define f(x)', title: 'Press TOOLS', key: 'tools', detail: 'Choose Define f(x) / Edit Function.', exprHtml: 'TOOLS → Define f(x)' },
          { group: '2. Define f(x)', title: 'Tap dedicated x key', key: 'xvar', detail: 'No ALPHA needed on CW — press the italic x circular key.', exprHtml: 'f(x)= x▯' },
          { group: '2. Define f(x)', title: 'Open exponent x^□', key: 'power', detail: 'Note on CW, x^□ sits left of x²!', exprHtml: 'f(x)= x<sup>▯</sup>' },
          { group: '2. Define f(x)', title: 'Enter power 3', key: 'n3', detail: 'Type 3 in exponent box.', exprHtml: 'f(x)= x<sup>3▯</sup>' },
          { group: '2. Define f(x)', title: 'Exit power box with ▶', key: 'replayRight', detail: 'Press ▶ so − 4x stays on the main line.', exprHtml: 'f(x)= x<sup>3</sup>▯' },
          { group: '2. Define f(x)', title: 'Finish − 4x − 9 & save', key: 'equals', detail: 'Enter − 4 x − 9 and press EXE to save f(x) (skip Range → OK).', exprHtml: 'f(x)= x<sup>3</sup>−4x−9', result: 'SAVED' },
          { group: '3. Test Midpoints', title: 'Type x = 2 in table row', key: 'n2', detail: 'With cursor in x column, type 2 then EXE.', exprHtml: 'x=2 | f(x)= ?', result: '−9' },
          { group: '3. Test Midpoints', title: 'Type x = 3 then x = 2.5', key: 'equals', detail: 'Type 3 EXE (+6) → bracket [2, 3]. Then type 2.5 EXE → outputs −3.375 directly in Table!', exprHtml: 'x=2.5 → −3.375', result: '−3.375' },
        ],
      };
    }

    if (isMS) {
      return {
        subtitle: 'S-V.P.A.M. uses ^ caret (no arrow exit!) and returns −3.375 directly without S⇔D.',
        equationLabel: 'f(x) = x³ − 4x − 9 = 0 on [2, 3]',
        examTrick: 'On fx-991MS, typing X ^ 3 − stays inline (no right-arrow needed!), and CALC immediately prints decimals!',
        modelNote: '2-Line MS model has no superscript boxes, no Table mode, and no S⇔D key (answers default to decimal).',
        steps: [
          { group: '1. Clear', title: 'Reset line', key: 'ac', detail: 'Press AC to clear display.', exprHtml: '_' },
          { group: '2. Type X^3-4X-9', title: 'Press ALPHA', key: 'alpha', detail: 'Enable red ALPHA letters.', exprHtml: '_', modBadge: 'A' },
          { group: '2. Type X^3-4X-9', title: 'Press ) for X', key: 'rparen', detail: 'Prints X directly on line 1.', exprHtml: 'X_' },
          { group: '2. Type X^3-4X-9', title: 'Press ^ caret power', key: 'power', detail: 'Prints ^ symbol (no box!).', exprHtml: 'X^_' },
          { group: '2. Type X^3-4X-9', title: 'Type 3 then minus directly', key: 'n3', detail: 'Press 3, then − 4 ALPHA ) − 9 (no ▶ exit step needed on MS!).', exprHtml: 'X^3-4X-9_' },
          { group: '3. Find Bracket', title: 'Press CALC for X = 2', key: 'calc', detail: 'Prompts X? on line 2.', exprHtml: 'X?' },
          { group: '3. Find Bracket', title: 'Type 2 then =', key: 'equals', detail: 'Immediately displays −9.', exprHtml: 'X^3-4X-9', result: '-9' },
          { group: '3. Find Bracket', title: 'CALC for X = 3 → +6', key: 'calc', detail: 'Press CALC, 3, = → +6 (bracket [2, 3]).', exprHtml: 'X^3-4X-9', result: '6' },
          { group: '4. Iter 1 (m=2.5)', title: 'CALC for X = 2.5', key: 'n2', detail: 'Press CALC, enter 2.5, press =.', exprHtml: 'X? 2.5' },
          { group: '4. Iter 1 (m=2.5)', title: 'Read decimal directly!', key: 'equals', detail: 'MS skips fractions automatically and shows −3.375 on the 7-segment row!', exprHtml: 'X^3-4X-9', result: '-3.375' },
        ],
      };
    }

    // Natural Display CALC family: ES PLUS (2nd & 1st) vs EX ClassWiz
    return {
      subtitle: isEX
        ? 'ClassWiz EX gives you a dedicated x key on the right — type X³ − 4X − 9 once and tap CALC!'
        : 'Type f(X) = X³ − 4X − 9 once using ALPHA ), then test bounds and midpoints via CALC.',
      equationLabel: 'f(x) = x³ − 4x − 9 = 0 on [2, 3]',
      examTrick: isEX
        ? 'Use the dedicated top-right x button instead of ALPHA+) to save 2 keystrokes per variable!'
        : 'Never retype the polynomial 6 times! Press ALPHA → ) for X, press ▶ to exit x^□, then use CALC.',
      modelNote: isEX
        ? 'Dedicated x button (no ALPHA) • Exact −27/8 fraction toggles to −3.375 with S⇔D.'
        : 'ALPHA + ) types X • Mandatory ▶ after exponent • S⇔D converts −27/8 to −3.375.',
      steps: [
        { group: '1. Clear', title: 'Reset workspace', key: 'ac', detail: 'Press AC to start clean.', exprHtml: '▯' },
        ...(isEX
          ? [{ group: '2. Type f(x)', title: 'Press dedicated x key', key: 'xvar' as KeyId, detail: 'On 991EX ClassWiz, tap x directly (Row 2 far right)!', exprHtml: 'x▯' }]
          : [
              { group: '2. Type f(X)', title: 'Activate ALPHA for X', key: 'alpha' as KeyId, detail: 'Tap ALPHA to enter pink variable mode.', exprHtml: '▯', modBadge: 'A' as const },
              { group: '2. Type f(X)', title: 'Insert X using ) key', key: 'rparen' as KeyId, detail: 'Press ) to insert X.', exprHtml: 'X▯' },
            ]),
        { group: '2. Type f(X)', title: 'Open exponent x^□', key: 'power', detail: 'Moves cursor into superscript box.', exprHtml: 'x<sup>▯</sup>' },
        { group: '2. Type f(X)', title: 'Enter power 3', key: 'n3', detail: 'Type 3 inside exponent.', exprHtml: 'x<sup>3▯</sup>' },
        { group: '2. Type f(X)', title: 'Exit superscript with ▶', key: 'replayRight', detail: 'Tap ▶ on Replay so − 4x stays on the baseline!', exprHtml: 'x<sup>3</sup>▯' },
        { group: '2. Type f(X)', title: 'Type minus & 4x − 9', key: 'minus', detail: 'Type − 4 x − 9 using your model’s X key.', exprHtml: 'x<sup>3</sup>−4x−9▯' },
        { group: '3. Find Bracket', title: 'Press CALC for x = 2', key: 'calc', detail: 'Prompts x? so you evaluate at lower bound 2.', exprHtml: 'x? _' },
        { group: '3. Find Bracket', title: 'Enter 2 then =', key: 'equals', detail: 'Type 2 then = → f(2) = −9 (negative).', exprHtml: 'x<sup>3</sup>−4x−9', result: '−9' },
        { group: '3. Find Bracket', title: 'CALC x = 3 → +6', key: 'calc', detail: 'Press CALC → 3 → = gives +6. Bracket is [2, 3].', exprHtml: 'x<sup>3</sup>−4x−9', result: '6' },
        { group: '4. Iter 1 (m=2.5)', title: 'CALC midpoint 2.5', key: 'n2', detail: 'Press CALC, enter 2.5.', exprHtml: 'x? 2.5' },
        { group: '4. Iter 1 (m=2.5)', title: 'Evaluate f(2.5)', key: 'equals', detail: 'MathIO outputs −27/8 first! Tap S⇔D next.', exprHtml: 'x<sup>3</sup>−4x−9', result: '−27/8' },
        { group: '4. Iter 1 (m=2.5)', title: 'Toggle decimal via S⇔D', key: 'sd', detail: 'Converts −27/8 → −3.375 (< 0). New bracket: [2.5, 3].', exprHtml: 'x<sup>3</sup>−4x−9', result: '−3.375' },
      ],
    };
  }

  if (topicId === 'newton-raphson') {
    if (isCW) {
      return {
        subtitle: '991CW Ans self-loop: EXE stores Ans, then FORMAT converts exact fractions into decimals.',
        equationLabel: 'f(x) = x³ − 4x − 9, x₀ = 2.5',
        examTrick: 'In Calculate mode: type 2.5 EXE → build Ans − (Ans³−4Ans−9)/(3Ans²−4) → tap EXE repeatedly → press FORMAT → Decimal if needed.',
        modelNote: 'fx-991CW puts Ans on Row 5 Col 1 and replaces = with EXE and S⇔D with FORMAT.',
        steps: [
          { group: '1. Store x₀', title: 'Open Calculate app', key: 'home', detail: 'Make sure you are in Calculate mode.', exprHtml: '▯' },
          { group: '1. Store x₀', title: 'Enter 2.5 & press EXE', key: 'equals', detail: 'Type 2.5 then EXE so Ans holds 2.5.', exprHtml: '2.5', result: '2.5' },
          { group: '2. Build Loop', title: 'Press Ans key', key: 'ans', detail: 'Note Ans is on Row 5 Col 1 (above 7) on CW!', exprHtml: 'Ans▯' },
          { group: '2. Build Loop', title: 'Minus fraction □/□', key: 'fraction', detail: 'Press − then □/□ template.', exprHtml: 'Ans−[▯/□]' },
          { group: '2. Build Loop', title: 'Enter numerator & ▼ denominator', key: 'replayDown', detail: 'Enter Ans³−4Ans−9 (remember ▶ out of power!), press ▼ for 3Ans²−4.', exprHtml: 'Ans−[(Ans³−4Ans−9)/(3Ans²−4)]' },
          { group: '3. Iterate', title: 'Press EXE → x₁', key: 'equals', detail: 'First press outputs x₁ as fraction or decimal.', exprHtml: 'Ans−f(Ans)/f′(Ans)', result: '473/173' },
          { group: '3. Iterate', title: 'Use FORMAT → Decimal', key: 'format', detail: 'Press FORMAT, choose Decimal → 2.72881. Then keep tapping EXE for x₂ = 2.7068, x₃ = 2.70653!', exprHtml: 'Ans−f(Ans)/f′(Ans)', result: '2.72881' },
        ],
      };
    }

    if (isMS) {
      return {
        subtitle: '2-Line MS Ans loop uses parentheses (no fraction box!) and updates decimal on every = tap.',
        equationLabel: 'f(x) = x³ − 4x − 9, x₀ = 2.5',
        examTrick: 'Type 2.5 =, then Ans−(Ans^3−4Ans−9)÷(3Ans²−4). Watch MS print 4 decimals straight away on every =!',
        modelNote: 'Always wrap BOTH numerator and denominator in parentheses ( ) ÷ ( ) on S-V.P.A.M. MS!',
        steps: [
          { group: '1. Store x₀', title: 'Clear screen', key: 'ac', detail: 'Press AC.', exprHtml: '_' },
          { group: '1. Store x₀', title: 'Type 2.5 and =', key: 'equals', detail: 'Stores 2.5 into Ans.', exprHtml: '2.5', result: '2.5' },
          { group: '2. Build Loop', title: 'Insert Ans − (', key: 'ans', detail: 'Press Ans, −, then ( to wrap numerator cleanly.', exprHtml: 'Ans-(_' },
          { group: '2. Build Loop', title: 'Enter Ans^3−4Ans−9)', key: 'power', detail: 'Type Ans ^ 3 − 4 Ans − 9 ) — no ▶ arrow needed.', exprHtml: 'Ans-(Ans^3-4Ans-9)_' },
          { group: '2. Build Loop', title: 'Divide by (3Ans²−4)', key: 'div', detail: 'Press ÷ ( 3 Ans x² − 4 ).', exprHtml: 'Ans-(Ans^3-4Ans-9)÷(3Ans²-4)' },
          { group: '3. Iterate', title: 'Press = for x₁', key: 'equals', detail: 'Prints x₁ = 2.72881 directly.', exprHtml: 'Ans-(Ans^3-4Ans-9)÷(...)', result: '2.72881' },
          { group: '3. Iterate', title: 'Press = again for x₂ & x₃', key: 'equals', detail: 'Second tap → 2.70680; third tap → 2.70653 (converged!).', exprHtml: 'Ans-(Ans^3-4Ans-9)÷(...)', result: '2.70653' },
        ],
      };
    }

    return {
      subtitle: 'Use the Ans self-loop trick on Natural Display to compute x₁, x₂, x₃ in 5 seconds.',
      equationLabel: 'f(x) = x³ − 4x − 9,  f′(x) = 3x² − 4,  x₀ = 2.5',
      examTrick: 'Type 2.5 = first so Ans = x₀, enter Ans − □/□ template, then press = and S⇔D cleanly.',
      modelNote: `${isEX ? '991EX ClassWiz' : '991ES PLUS'}: Wrap fraction cleanly with □/□ + ▼ down arrow, and tap S⇔D for decimal.`,
      steps: [
        { group: '1. Store x₀', title: 'Clear & enter 2.5', key: 'ac', detail: 'Press AC, then type 2 . 5.', exprHtml: '2.5▯' },
        { group: '1. Store x₀', title: 'Lock x₀ into Ans', key: 'equals', detail: 'Press = so Ans = 2.5.', exprHtml: '2.5', result: '2.5' },
        { group: '2. Build Loop', title: 'Start Ans − □/□', key: 'fraction', detail: 'Press Ans, −, then fraction key □/□.', exprHtml: 'Ans−[▯/□]' },
        { group: '2. Build Loop', title: 'Numerator Ans³−4Ans−9', key: 'power', detail: 'Type Ans x^□ 3 ▶ − 4 Ans − 9 (remember ▶ after 3!).', exprHtml: 'Ans−[(Ans<sup>3</sup>−4Ans−9)/□]' },
        { group: '2. Build Loop', title: 'Move to denominator ▼', key: 'replayDown', detail: 'Press ▼ down arrow and type 3 Ans x² − 4.', exprHtml: 'Ans−[(Ans<sup>3</sup>−4Ans−9)/(3Ans<sup>2</sup>−4)]' },
        { group: '3. Iterate', title: 'Tap = → x₁', key: 'equals', detail: 'Press = then S⇔D → 2.72881.', exprHtml: 'Ans−f(Ans)/f′(Ans)', result: '2.72881' },
        { group: '3. Iterate', title: 'Tap = twice more → x₂, x₃', key: 'equals', detail: 'Ans auto-updates! 2nd tap gives 2.70680; 3rd tap gives 2.70653.', exprHtml: 'Ans−f(Ans)/f′(Ans)', result: '2.70653' },
      ],
    };
  }

  if (topicId === 'secant') {
    if (isCW) {
      return {
        subtitle: '991CW hides Angle Unit inside SETTINGS (not SHIFT+MENU)! Switch to Radians before trig.',
        equationLabel: 'f(x) = x·sin(x) − 3·cos(x) = 0 (Rad)',
        examTrick: 'Press SETTINGS → Calc Settings → Angle Unit → Radian before evaluating trig equations on 991CW.',
        modelNote: 'Always check the R icon on the top status bar before touching sin, cos, or tan.',
        defaultAngle: 'R',
        steps: [
          { group: '1. Radians Mode', title: 'Press SETTINGS', key: 'settings', detail: 'On CW, angle settings live under SETTINGS.', exprHtml: 'Calc Settings', angleMode: 'D' },
          { group: '1. Radians Mode', title: 'Pick Angle Unit → Radian', key: 'ok', detail: 'Select Calc Settings → Angle Unit → Radian (OK). R badge appears.', exprHtml: 'Angle Unit: Radian', angleMode: 'R' },
          { group: '2. Evaluate f(x)', title: 'Use Table or direct x', key: 'xvar', detail: 'Evaluate f(x₀) and f(x₁) with dedicated x key & sin/cos.', exprHtml: 'x·sin(x)−3·cos(x)', result: '0.03148', angleMode: 'R' },
        ],
      };
    }

    if (isMS) {
      return {
        subtitle: 'On fx-991MS, press MODE repeatedly until Deg/Rad/Gra appears, then select 2: Rad!',
        equationLabel: 'f(x) = x·sin(x) − 3·cos(x) = 0 (Rad)',
        examTrick: 'Warning: on 991MS, Radian is 2 (under MODE MODE MODE MODE), NOT 4 like ES/EX!',
        modelNote: '991MS uses multiple MODE taps (4 presses) instead of SHIFT+MODE.',
        defaultAngle: 'R',
        steps: [
          { group: '1. Radians Mode', title: 'Tap MODE 4 times', key: 'mode', detail: 'Cycle MODE until "Deg  Rad  Gra / 1   2   3" appears.', exprHtml: 'Deg  Rad  Gra', angleMode: 'D' },
          { group: '1. Radians Mode', title: 'Press 2 for Rad', key: 'n2', detail: 'R appears at top! (Never press 4 by mistake on MS.)', exprHtml: '_', angleMode: 'R' },
          { group: '2. Evaluate f(X)', title: 'Enter X*sin(X)-3cos(X)', key: 'calc', detail: 'Use ALPHA ) for X and CALC at x₀, x₁.', exprHtml: 'Xsin(X)-3cos(X)', result: '0.03148', angleMode: 'R' },
        ],
      };
    }

    return {
      subtitle: 'Switch to Radians via SHIFT+SETUP → 4:Rad, then evaluate x·sin(x) − 3·cos(x) with CALC.',
      equationLabel: 'f(x) = x·sin(x) − 3·cos(x) = 0 (Radians Mode)',
      examTrick: 'Most IPU Secant/Newton trig mistakes happen because calculators default to D (Degrees) instead of R (Radians).',
      modelNote: `${isEX ? '991EX' : '991ES PLUS'}: SHIFT + MODE(SETUP) → 2:Angle Unit / 4:Rad.`,
      defaultAngle: 'R',
      steps: [
        { group: '1. Radians Mode', title: 'Press SHIFT', key: 'shift', detail: 'Activate yellow SETUP layer.', exprHtml: '▯', modBadge: 'S', angleMode: 'D' },
        { group: '1. Radians Mode', title: 'Open SETUP', key: 'mode', detail: 'Open Setup menu.', exprHtml: isEX ? '2:Angle Unit' : '3:Deg  4:Rad', modBadge: 'S', angleMode: 'D' },
        { group: '1. Radians Mode', title: isEX ? 'Select 2:Angle → 2:Rad' : 'Press 4: Rad', key: isEX ? 'n2' : 'n4', detail: 'LCD indicator switches cleanly to R!', exprHtml: '▯', angleMode: 'R' },
        { group: '2. CALC f(x)', title: isEX ? 'Enter x·sin(x)−3·cos(x)' : 'Enter X·sin(X)−3·cos(X)', key: isEX ? 'xvar' : 'sin', detail: 'Close every trig parenthesis cleanly before hitting CALC.', exprHtml: 'xsin(x)−3cos(x)', angleMode: 'R' },
        { group: '2. CALC f(x)', title: 'CALC at x = 1.2', key: 'calc', detail: 'Type 1.2 = → f(1.2) = 0.03148.', exprHtml: 'xsin(x)−3cos(x)', result: '0.03148', angleMode: 'R' },
      ],
    };
  }

  // Integration Topics: newton-cotes, romberg, gaussian-quadrature
  if (isCW) {
    return {
      subtitle: 'Generate the y₀..yₙ table in HOME → Table, and verify your final integral via CATALOG → Integration!',
      equationLabel: '∫₀¹ 1 / (1 + x²) dx  (n = 4, h = 0.25)',
      examTrick: 'On 991CW, ∫□ moved inside CATALOG (book icon) → Func Analysis → Integration!',
      modelNote: 'HOME → Table makes copying Simpson tables instant; CATALOG → Func Analysis gives the exact ∫ reference.',
      steps: [
        { group: '1. Build Table', title: 'HOME → Table', key: 'home', detail: 'Select Table under HOME, then TOOLS → Define f(x) = 1/(1+x²).', exprHtml: 'f(x)= 1/(1+x²)' },
        { group: '1. Build Table', title: 'Set Start=0, End=1, Step=0.25', key: 'tools', detail: 'Under TOOLS → Table Range, enter Step 0.25 then Execute.', exprHtml: '0→1 step 0.25', result: 'TABLE READY' },
        { group: '2. Verify ∫', title: 'Return HOME → Calculate', key: 'home', detail: 'Switch back to Calculate.', exprHtml: '▯' },
        { group: '2. Verify ∫', title: 'Open CATALOG (📖)', key: 'catalog', detail: 'Navigate to Func Analysis → Integration ∫.', exprHtml: 'Func Analysis → ∫' },
        { group: '2. Verify ∫', title: 'Evaluate exact integral', key: 'equals', detail: 'Enter integrand 1/(1+x²) and limits 0, 1 → EXE + FORMAT.', exprHtml: '∫₀¹ (1/(1+x²))dx', result: '0.785398' },
      ],
    };
  }

  if (isMS) {
    return {
      subtitle: 'MS has no TABLE mode: use CALC for each yᵢ, then verify using comma syntax ∫(expr, a, b)!',
      equationLabel: '∫₀¹ 1 / (1 + x²) dx  (n = 4, h = 0.25)',
      examTrick: 'On fx-991MS, definite integrals MUST use comma syntax: ∫(1÷(1+X^2), 0, 1) using the physical comma (,) key!',
      modelNote: 'Use the physical , key between expression, lower limit, and upper limit — missing commas cause Syntax ERROR.',
      steps: [
        { group: '1. Build Table', title: 'Type 1÷(1+X²)', key: 'alpha', detail: 'Enter 1 ÷ ( 1 + ALPHA ) x² ), then press CALC at 0, 0.25, 0.5, 0.75, 1.', exprHtml: '1÷(1+X²)', result: '0.94118' },
        { group: '2. Verify ∫', title: 'Press ∫dx button', key: 'integral', detail: 'Opens "∫(" on MS line 1.', exprHtml: '∫(_' },
        { group: '2. Verify ∫', title: 'Enter expr then comma ,', key: 'commaSep', detail: 'Type 1÷(1+X²), then press the physical , key.', exprHtml: '∫(1÷(1+X²),_' },
        { group: '2. Verify ∫', title: 'Enter limits 0,1) and =', key: 'equals', detail: 'Finish with 0 , 1 ) and press = (~2s solve) → 0.785398!', exprHtml: '∫(1÷(1+X²),0,1)', result: '0.785398' },
      ],
    };
  }

  if (
    topicId === 'gauss-elimination-pivoting' ||
    topicId === 'gauss-jordan' ||
    topicId === 'lu-cholesky'
  ) {
    if (isCW) {
      return {
        subtitle: 'Verify your 3×3 hand-solved solution [x, y, z] in 10 seconds using HOME → Equation!',
        equationLabel: 'Verify Ax = b (3×3 Simultaneous System)',
        examTrick: 'Always verify your final x, y, z before leaving the exam hall via Equation → Simul Equation → 3 Unknowns!',
        modelNote: 'fx-991CW: HOME → Equation → OK → Simul Equation → 3 Unknowns → EXE.',
        steps: [
          { group: '1. Open Equation', title: 'Press HOME 🏠', key: 'home', detail: 'Open the app grid.', exprHtml: 'Select: Equation' },
          { group: '1. Open Equation', title: 'Select Equation & OK', key: 'ok', detail: 'Choose Simul Equation → 3 Unknowns.', exprHtml: 'Simul Eq: 2~4 Unknowns' },
          { group: '1. Open Equation', title: 'Press 3 Unknowns', key: 'n3', detail: 'Grid opens for a₁x + b₁y + c₁z = d₁.', exprHtml: '[a₁  b₁  c₁ | d₁]' },
          { group: '2. Solve Ax=b', title: 'Enter coefficients & EXE', key: 'equals', detail: 'Press EXE after every entry, then one final EXE gives x, ▼ gives y, ▼ gives z (tap FORMAT if fraction)!', exprHtml: 'x = ?  y = ?  z = ?', result: 'x, y, z' },
        ],
      };
    }

    if (isMS) {
      return {
        subtitle: 'Verify your 3×3 hand-solved solution using MODE (3×) → 1: EQN → 3 Unknowns!',
        equationLabel: 'Verify Ax = b (3×3 Simultaneous System)',
        examTrick: 'On fx-991MS, press MODE 3 times to see EQN (1), pick 3 Unknowns, then enter rows a₁, b₁, c₁, d₁!',
        modelNote: 'MS prompts one coefficient at a time (a1?, b1?, c1?, d1?...) and prints x, y, z as decimals directly.',
        steps: [
          { group: '1. Open EQN', title: 'Press MODE 3 times', key: 'mode', detail: 'Cycle MODE until "EQN  MAT  VCT / 1   2   3" appears.', exprHtml: 'EQN  MAT  VCT' },
          { group: '1. Open EQN', title: 'Press 1 for EQN', key: 'n1', detail: 'Displays "Unknowns? 2  3".', exprHtml: 'Unknowns?  2   3' },
          { group: '1. Open EQN', title: 'Press 3 Unknowns', key: 'n3', detail: 'Prompts a1? on line 1.', exprHtml: 'a1?' },
          { group: '2. Solve Ax=b', title: 'Type coefficients + =', key: 'equals', detail: 'Press = after each entry a1..d3; final = displays x=, ▼ gives y=, z=!', exprHtml: 'x=  |  y=  |  z=', result: 'x, y, z' },
        ],
      };
    }

    return {
      subtitle: isEX
        ? 'Verify your 3×3 Gauss/LU answer [x, y, z] in 10 seconds via MENU → A: Equation!'
        : 'Verify your 3×3 Gauss/LU answer [x, y, z] in 10 seconds via MODE → 5: EQN!',
      equationLabel: 'Verify Ax = b (3×3 Simultaneous System)',
      examTrick: isEX
        ? 'Press MENU → A [(-)] → 1: Simul Equation → 3 to check every elimination step!'
        : 'Press MODE → 5: EQN → 2 (aₙX+bₙY+cₙZ=dₙ) to cross-check your hand-solved x, y, z — or use MODE → 6: MATRIX for A⁻¹!',
      modelNote: isEX
        ? '991EX: MENU → (−) for A:Equation → 1 → 3 Unknowns.'
        : '991ES PLUS: MODE → 5 (EQN) → 2 (3-unknown matrix); press S⇔D for decimal check.',
      steps: [
        { group: '1. Open EQN', title: isEX ? 'Press MENU' : 'Press MODE', key: 'mode', detail: isEX ? 'Open ClassWiz icon menu.' : 'Open Casio mode list.', exprHtml: isEX ? 'A: Equation/Func' : '5:EQN   6:MATRIX' },
        { group: '1. Open EQN', title: isEX ? 'Press A [(−)]' : 'Press 5 (EQN)', key: isEX ? 'neg' : 'n5', detail: isEX ? 'Opens 1:Simul Equation.' : 'Lists 4 equation templates.', exprHtml: isEX ? '1:Simul Equation' : '2:aₙX+bₙY+cₙZ=dₙ' },
        { group: '1. Open EQN', title: isEX ? '1 → 3 Unknowns' : 'Press 2 for 3×3', key: isEX ? 'n3' : 'n2', detail: 'Augmented 3×4 matrix grid appears!', exprHtml: '[a₁  b₁  c₁ | d₁]' },
        { group: '2. Solve Ax=b', title: 'Enter row entries & =', key: 'equals', detail: 'Type each coefficient + =; final = prints Exact x (▼ for y, z; S⇔D for decimal)!', exprHtml: 'X = ?  Y = ?  Z = ?', result: 'x, y, z' },
      ],
    };
  }

  // ES PLUS & EX Integration
  return {
    subtitle: isEX
      ? 'Use MENU → 9: Table to copy all y₀..yₙ in seconds, and verify ∫ directly with ∫□!'
      : 'Use MODE → 7: TABLE to generate y₀..yₙ automatically, and cross-check with ∫□!',
    equationLabel: '∫₀¹ 1 / (1 + x²) dx  (n = 4, h = 0.25)',
    examTrick: isEX
      ? 'On 991EX ClassWiz, Table is MENU → 9 (with Step = h). Verify final Simpson sum via ∫□!'
      : 'Use MODE → 7: TABLE with Step = h to fill your Simpson/Trapezoidal table error-free!',
    modelNote: `${isEX ? '991EX: MENU 9 Table + dedicated x' : '991ES PLUS: MODE 7 TABLE + ALPHA+)'}.`,
    steps: [
      { group: '1. Table Mode', title: isEX ? 'Press MENU' : 'Press MODE', key: 'mode', detail: 'Open mode selector.', exprHtml: isEX ? '1:Calc  9:Table' : '1:COMP  7:TABLE' },
      { group: '1. Table Mode', title: isEX ? 'Press 9 (Table)' : 'Press 7 (TABLE)', key: isEX ? 'n9' : 'n7', detail: 'Prompts f(x)=.', exprHtml: 'f(x)= ▯' },
      { group: '1. Table Mode', title: 'Type 1/(1+x²)', key: 'fraction', detail: `Use □/□ for 1 ÷ (1 + ${isEX ? 'x' : 'ALPHA+)'}²).`, exprHtml: 'f(x)= 1/(1+x²)' },
      { group: '1. Table Mode', title: 'Start=0, End=1, Step=0.25', key: 'equals', detail: 'Copy all y₀..y₄ rows from the table directly onto your answer sheet!', exprHtml: '0→1 | 0.25→0.9412', result: 'TABLE READY' },
      { group: '2. Verify ∫', title: isEX ? 'MENU 1 + press ∫□' : 'MODE 1 + press ∫□', key: 'integral', detail: 'Fill 1/(1+x²), limits 0 to 1, and press = to cross-check your Simpson sum!', exprHtml: '∫₀¹ (1/(1+x²))dx', result: '0.785398' },
    ],
  };
}

export function hasCalculatorGuide(topicId: string): boolean {
  return [
    'bisection',
    'newton-raphson',
    'secant',
    'newton-cotes',
    'romberg',
    'gaussian-quadrature',
    'gauss-elimination-pivoting',
    'gauss-jordan',
    'lu-cholesky',
  ].includes(topicId);
}

export function getCalculatorSubtitle(topicId: string): string {
  const sample = getWorkflow(topicId, 'fx-991es-plus-2');
  return sample ? sample.subtitle : 'Step-by-step Casio scientific calculator keystrokes.';
}

export function CalculatorGuide({ topicId }: { topicId: string }) {
  const [modelId, setModelId] = useState<CalcModelId>('fx-991es-plus-2');
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  const model = useMemo(
    () => CALCULATOR_MODELS.find((m) => m.id === modelId) ?? CALCULATOR_MODELS[0],
    [modelId]
  );

  const workflow = useMemo(() => getWorkflow(topicId, modelId), [topicId, modelId]);

  useEffect(() => {
    setStepIdx(0);
    setAutoPlay(false);
  }, [topicId, modelId]);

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
    }, 1200);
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
      {/* Top Header + Interactive Model Switcher */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Cpu className="w-4 h-4 text-[var(--accent)]" />
              <h4 className="font-grotesk text-sm sm:text-base font-bold text-[var(--ink-primary)]">
                {model.fullName}
              </h4>
              <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--accent)]">
                {model.diffBadge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{model.tagline}</p>
          </div>

          <span className="font-mono text-xs font-semibold text-[var(--converged)] bg-[var(--converged-soft)] border border-[var(--converged-border)] px-2.5 py-1 rounded-md">
            {workflow.equationLabel}
          </span>
        </div>

        {/* All 5 College Calculator Versions */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Select Casio calculator model">
          {CALCULATOR_MODELS.map((m) => {
            const active = m.id === model.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setModelId(m.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] shadow-xs'
                    : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-main)] hover:border-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {m.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive Two-Column Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[264px_minmax(0,1fr)] gap-5 p-4 sm:p-5 items-start">
        {/* Left: Calibrated Physical Calculator Photo + Model-Accurate LCD */}
        <div className="mx-auto w-full max-w-[240px] lg:max-w-[264px] shrink-0 space-y-2">
          <div
            className="relative w-full select-none rounded-[20px] overflow-hidden drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]"
            style={{ aspectRatio: model.aspect }}
          >
            <img
              src={model.image}
              alt={model.fullName}
              className="absolute inset-0 h-full w-full object-fill pointer-events-none"
              draggable={false}
            />

            {/* Authentic Model LCD Viewport */}
            <div
              className="pointer-events-none absolute rounded-[3px] flex flex-col justify-between px-[5%] py-[3.5%] text-[#1a261c] overflow-hidden"
              style={{
                left: `${model.lcd.left}%`,
                top: `${model.lcd.top}%`,
                width: `${model.lcd.width}%`,
                height: `${model.lcd.height}%`,
                backgroundImage:
                  'radial-gradient(rgba(26,38,28,0.06) 0.5px, transparent 0.5px)',
                backgroundSize: '3px 3px',
              }}
            >
              {/* Status Bar */}
              <div className="flex items-center justify-between text-[8px] font-mono font-bold tracking-wider leading-none opacity-85">
                <div className="flex items-center gap-1">
                  {step.modBadge && (
                    <span className="bg-[#1a261c] text-[#d5e3d8] px-[3px] py-[0.5px] rounded-[1px] text-[7.5px]">
                      {step.modBadge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="border border-[#1a261c]/70 px-[3px] leading-tight text-[7.5px]">
                    {angleMode}
                  </span>
                  <span>{model.lcd.twoLine ? 'SCI' : 'Math'}</span>
                </div>
              </div>

              {/* Expression Line */}
              <div
                className={`font-mono font-semibold leading-snug tracking-tight truncate ${
                  model.lcd.twoLine ? 'text-[10px] tracking-wide' : 'text-[11px] sm:text-[12px]'
                }`}
                dangerouslySetInnerHTML={{ __html: step.exprHtml }}
              />

              {/* Evaluation Output Line */}
              <div
                className={`text-right font-mono font-bold leading-none tabular-nums min-h-[14px] ${
                  model.lcd.twoLine ? 'text-[13px] tracking-widest' : 'text-[12px] sm:text-[14px]'
                }`}
              >
                {step.result ?? ''}
              </div>
            </div>

            {/* Pixel-Accurate Interactive Button Hotspots */}
            {model.hotspots.map((k) => {
              const isTarget = step.key === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => handleKeyTap(k.id)}
                  title={isTarget ? `Press ${KEY_LABELS[k.id]} (Next Step)` : KEY_LABELS[k.id]}
                  aria-label={`${model.shortName} key ${KEY_LABELS[k.id]}`}
                  className={`absolute transition-all duration-150 ${
                    k.round ? 'rounded-full' : 'rounded-[6px]'
                  } ${
                    isTarget
                      ? 'z-20 border-2 border-amber-300 bg-orange-500/45 shadow-[0_0_0_3px_rgba(249,115,22,0.48),0_0_18px_rgba(249,115,22,0.9)] animate-pulse cursor-pointer scale-[1.04]'
                      : 'z-10 border border-transparent hover:border-white/30 hover:bg-white/10 cursor-pointer'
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
            Tap the glowing key on the calculator to advance!
          </p>
        </div>

        {/* Right: Exam Shortcut, Model Output Note, Action Card & Key Sequence */}
        <div className="min-w-0 space-y-4">
          <div className="rounded-lg border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-3.5 py-2.5 flex items-start gap-2.5 text-xs sm:text-[13px] text-[var(--ink-primary)]">
            <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div>
                <strong className="font-semibold">Exam Shortcut:</strong> {workflow.examTrick}
              </div>
              <div className="text-[11px] font-mono text-[var(--ink-secondary)]">
                Model difference: {workflow.modelNote}
              </div>
            </div>
          </div>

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

          {/* Phase Jump Pills & Clickable Sequence */}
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
