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
 * Splits prose into math blocks (`$$...$$`), inline math (`$...$`), and text.
 * Extracting math first guarantees markdown characters like `*` or `_` inside LaTeX are never mangled.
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

/**
 * Renders inline markdown (**bold**, *italic*, `code`) safely inside plain text segments.
 */
function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const mdRegex = /(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = mdRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(
        <React.Fragment key={`${keyPrefix}-t-${partIdx++}`}>
          {text.slice(lastIdx, match.index)}
        </React.Fragment>
      );
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong
          key={`${keyPrefix}-b-${partIdx++}`}
          className="font-semibold text-[var(--ink-primary)]"
        >
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={`${keyPrefix}-i-${partIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${partIdx++}`}
          className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] font-mono text-[0.9em] text-[var(--ink-primary)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    tokens.push(
      <React.Fragment key={`${keyPrefix}-t-${partIdx++}`}>{text.slice(lastIdx)}</React.Fragment>
    );
  }

  return tokens;
}

function renderLineWithMath(line: string, lineKey: string): React.ReactNode {
  const segments = parseMathSegments(line);
  return segments.map((seg, idx) => {
    if (seg.type === 'text') {
      return (
        <React.Fragment key={`${lineKey}-${idx}`}>
          {renderInlineMarkdown(seg.value, `${lineKey}-${idx}`)}
        </React.Fragment>
      );
    }
    if (seg.type === 'block') {
      return (
        <span
          key={`${lineKey}-${idx}`}
          className="block my-2.5 px-3.5 py-2.5 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] overflow-x-auto text-[var(--formula-ink)]"
        >
          <MathView math={seg.value} block />
        </span>
      );
    }
    return <MathView key={`${lineKey}-${idx}`} math={seg.value} className="mx-0.5" />;
  });
}

export function RichMathText({ text, className = '' }: RichMathTextProps) {
  const lines = useMemo(() => text.split('\n'), [text]);
  const hasMultipleLines = lines.length > 1;

  if (!hasMultipleLines) {
    return <span className={className}>{renderLineWithMath(text, 'single')}</span>;
  }

  return (
    <span className={`block space-y-2 ${className}`}>
      {lines.map((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) return null;
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('• ');
        if (isBullet) {
          const content = trimmed.slice(2);
          return (
            <span key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[var(--accent)] font-bold mt-0.5 shrink-0">&bull;</span>
              <span className="flex-1">{renderLineWithMath(content, `l-${idx}`)}</span>
            </span>
          );
        }
        return (
          <span key={idx} className="block">
            {renderLineWithMath(rawLine, `l-${idx}`)}
          </span>
        );
      })}
    </span>
  );
}
