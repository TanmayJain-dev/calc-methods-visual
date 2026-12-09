'use client';

import { useEffect, useState } from 'react';

export const AHEAD_COURSE_URL =
  'https://aheadofficial.in/course/y2-computational-methods';
export const AHEAD_COUPONS = ['AHDGARV', 'AHDPRACHI'] as const;
export type AheadCoupon = (typeof AHEAD_COUPONS)[number];

let pageVisitCoupon: AheadCoupon | null = null;

/**
 * Picks one AheadOfficial discount code per browser page load (50/50 between
 * AHDGARV and AHDPRACHI) after mount so SSR stays deterministic and all widgets
 * on the page display the same active coupon code.
 */
export function useAheadCoupon(): AheadCoupon {
  const [coupon, setCoupon] = useState<AheadCoupon>('AHDGARV');

  useEffect(() => {
    if (!pageVisitCoupon) {
      pageVisitCoupon = Math.random() < 0.5 ? 'AHDGARV' : 'AHDPRACHI';
    }
    setCoupon(pageVisitCoupon);
  }, []);

  return coupon;
}
