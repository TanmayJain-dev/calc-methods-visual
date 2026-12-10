import { sendGAEvent } from '@next/third-parties/google';

export const AHEAD_COURSE_URL =
  'https://aheadofficial.in/course/y2-computational-methods';
export const AHEAD_COUPONS = ['AHDGARV', 'AHDPRACHI'] as const;
export type AheadCoupon = (typeof AHEAD_COUPONS)[number];
export type CouponCopySource = 'floating' | 'footer';

const COPIED_STORAGE_KEY = 'cm_coupon_copied_v1';
let inFlightCopyReport: Promise<void> | null = null;

/**
 * Randomly selects an AheadOfficial discount code with a fair 50/50 chance.
 */
export function pickRandomAheadCoupon(): AheadCoupon {
  return Math.random() < 0.5 ? 'AHDGARV' : 'AHDPRACHI';
}

/**
 * Records a coupon copy at most once per user/browser; repeated clicks copy locally
 * without incrementing server metrics.
 */
export function reportUniqueCouponCopy(
  code: AheadCoupon,
  source: CouponCopySource
): void {
  if (typeof window === 'undefined') return;
  if (Array.isArray(window.dataLayer)) {
    sendGAEvent('event', 'coupon_copy', {
      coupon_code: code,
      placement: source,
    });
  }
  try {
    if (window.localStorage.getItem(COPIED_STORAGE_KEY) === '1') {
      return;
    }
  } catch {
    // Fall back to server cookie deduplication when localStorage is unavailable
  }

  if (inFlightCopyReport) return;

  inFlightCopyReport = fetch('/api/coupon-copy', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, source }),
  })
    .then((res) => {
      if (res.ok) {
        try {
          window.localStorage.setItem(COPIED_STORAGE_KEY, '1');
        } catch {
          // Ignore storage write failures
        }
      }
    })
    .catch(() => {
      // Never disrupt user clipboard feedback on transient network errors
    })
    .finally(() => {
      inFlightCopyReport = null;
    });
}
