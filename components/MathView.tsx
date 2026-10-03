'use client';

import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    katex?: {
      render: (tex: string, element: HTMLElement, options?: Record<string, unknown>) => void;
    };
  }
}

interface MathViewProps {
  math: string;
  block?: boolean;
  className?: string;
}

export function MathView({ math, block = false, className = '' }: MathViewProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let active = true;

    const render = () => {
      if (!active || !containerRef.current) return;
      if (typeof window !== 'undefined' && window.katex) {
        try {
          window.katex.render(math, containerRef.current, {
            displayMode: block,
            throwOnError: false,
          });
        } catch {
          if (containerRef.current) containerRef.current.innerText = math;
        }
      } else {
        setTimeout(render, 100);
      }
    };

    render();

    return () => {
      active = false;
    };
  }, [math, block]);

  return <span ref={containerRef} className={`inline-block ${className}`}>{math}</span>;
}
