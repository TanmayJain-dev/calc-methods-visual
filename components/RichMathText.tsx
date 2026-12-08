'use client';

import React, { useMemo } from 'react';
import { MathView } from './MathView';

interface RichMathTextProps {
  text: string;
  className?: string;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'inline'; value: string }
  | { type: 'block'; value: string };

/**
 * Parses mixed prose containing inline `$...$` and display `$$...$$` KaTeX expressions
 * so mathematical formulas and symbols always render cleanly without raw LaTeX leaks.
 */
function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ type: 'block', value: token.slice(2, -2).trim() });
    } else {
      segments.push({ type: 'inline', value: token.slice(1, -1).trim() });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

export function RichMathText({ text, className = '' }: RichMathTextProps) {
  const segments = useMemo(() => parseMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
        }
        if (seg.type === 'block') {
          return (
            <span
              key={idx}
              className="block my-2 px-3 py-2 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] overflow-x-auto text-[var(--formula-ink)]"
            >
              <MathView math={seg.value} block />
            </span>
          );
        }
        return <MathView key={idx} math={seg.value} className="mx-0.5" />;
      })}
    </span>
  );
}
