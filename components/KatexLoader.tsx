'use client';

/**
 * KaTeX stylesheet is now bundled locally via npm (`katex/dist/katex.min.css` in app/layout.tsx)
 * and rendered synchronously in MathView.tsx, eliminating CDN race conditions and raw LaTeX flashes.
 * This component is preserved as a safe no-op export for backwards compatibility.
 */
export function KatexLoader() {
  return null;
}
