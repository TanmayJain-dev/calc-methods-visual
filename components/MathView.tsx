'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathViewProps {
  math: string;
  block?: boolean;
  className?: string;
}

export function MathView({ math, block = false, className = '' }: MathViewProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
        strict: 'ignore',
        trust: false,
      });
    } catch {
      return '';
    }
  }, [math, block]);

  if (!html) {
    return (
      <span className={`font-mono text-current ${className}`}>
        {math}
      </span>
    );
  }

  return (
    <span
      className={`${block ? 'block w-full text-center' : 'inline-block align-baseline'} text-current ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
