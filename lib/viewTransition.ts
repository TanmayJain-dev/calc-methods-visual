import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

declare global {
  interface Window {
    __cmResolveVT?: () => void;
  }
}

/**
 * Uses the native View Transitions API to capture a live screenshot of the current page
 * and morph it smoothly into the destination page once React has painted it (no blank/black flash).
 */
export function startRouteMorph(router: AppRouterInstance, href: string): void {
  if (typeof window === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> };
  };

  if (prefersReduced || typeof docWithVT.startViewTransition !== 'function') {
    router.push(href);
    return;
  }

  docWithVT.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          window.__cmResolveVT = undefined;
          resolve();
        };
        window.__cmResolveVT = done;
        router.push(href);
        // Safety fallback if navigation takes longer than expected
        setTimeout(done, 800);
      })
  );
}

/**
 * Signals to an active View Transition that the destination route has rendered and painted.
 */
export function notifyRouteReady(): void {
  if (typeof window === 'undefined' || !window.__cmResolveVT) return;
  const fn = window.__cmResolveVT;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      fn();
    });
  });
}
