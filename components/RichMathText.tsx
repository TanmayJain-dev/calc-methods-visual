'use client';

import React, { useMemo } from 'react';
import { MathView } from './MathView';

interface RichMathTextProps {
  text: string;
  className?: string;
}

function renderTextWithPlaceholders(
  raw: string,
  mathTokens: { type: 'inline' | 'block'; value: string }[],
  keyPrefix: string
): React.ReactNode {
  const placeholderRegex = /(\u0000MATH(\d+)\u0000)/g;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = placeholderRegex.exec(raw)) !== null) {
    if (m.index > last) {
      nodes.push(<React.Fragment key={`${keyPrefix}-s-${k++}`}>{raw.slice(last, m.index)}</React.Fragment>);
    }
    const token = mathTokens[Number(m[2])];
    if (token) {
      if (token.type === 'block') {
        nodes.push(
          <span
            key={`${keyPrefix}-m-${k++}`}
            className="block my-2.5 px-3.5 py-2.5 rounded-md bg-[var(--formula-bg)] border border-[var(--border-subtle)] overflow-x-auto text-[var(--formula-ink)]"
          >
            <MathView math={token.value} block />
          </span>
        );
      } else {
        nodes.push(<MathView key={`${keyPrefix}-m-${k++}`} math={token.value} className="mx-0.5" />);
      }
    }
    last = m.index + m[0].length;
  }
  if (last < raw.length) {
    nodes.push(<React.Fragment key={`${keyPrefix}-s-${k++}`}>{raw.slice(last)}</React.Fragment>);
  }
  return nodes;
}

/**
 * Renders inline markdown (**bold**, *italic*, `code`) safely even when bold spans wrap inline math.
 */
function renderInlineMarkdown(
  text: string,
  mathTokens: { type: 'inline' | 'block'; value: string }[],
  keyPrefix: string
): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const mdRegex = /(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|`[^`\n]+?`)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = mdRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(
        <React.Fragment key={`${keyPrefix}-t-${partIdx++}`}>
          {renderTextWithPlaceholders(text.slice(lastIdx, match.index), mathTokens, `${keyPrefix}-${partIdx}`)}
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
          {renderTextWithPlaceholders(token.slice(2, -2), mathTokens, `${keyPrefix}-b-${partIdx}`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={`${keyPrefix}-i-${partIdx++}`} className="italic">
          {renderTextWithPlaceholders(token.slice(1, -1), mathTokens, `${keyPrefix}-i-${partIdx}`)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${partIdx++}`}
          className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] font-mono text-[0.9em] text-[var(--ink-primary)]"
        >
          {renderTextWithPlaceholders(token.slice(1, -1), mathTokens, `${keyPrefix}-c-${partIdx}`)}
        </code>
      );
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    tokens.push(
      <React.Fragment key={`${keyPrefix}-t-${partIdx++}`}>
        {renderTextWithPlaceholders(text.slice(lastIdx), mathTokens, `${keyPrefix}-end`)}
      </React.Fragment>
    );
  }

  return tokens;
}

function renderLineWithMath(line: string, lineKey: string): React.ReactNode {
  const mathTokens: { type: 'inline' | 'block'; value: string }[] = [];
  const masked = line.replace(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g, (full) => {
    const idx = mathTokens.length;
    if (full.startsWith('$$') && full.endsWith('$$')) {
      mathTokens.push({ type: 'block', value: full.slice(2, -2).trim() });
    } else {
      mathTokens.push({ type: 'inline', value: full.slice(1, -1).trim() });
    }
    return `\u0000MATH${idx}\u0000`;
  });
  return renderInlineMarkdown(masked, mathTokens, lineKey);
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
