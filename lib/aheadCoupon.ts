export const AHEAD_COURSE_URL =
  'https://aheadofficial.in/course/y2-computational-methods';
export const AHEAD_COUPONS = ['AHDGARV', 'AHDPRACHI'] as const;
export type AheadCoupon = (typeof AHEAD_COUPONS)[number];

/**
 * Randomly selects an AheadOfficial discount code with a fair 50/50 chance.
 */
export function pickRandomAheadCoupon(): AheadCoupon {
  return Math.random() < 0.5 ? 'AHDGARV' : 'AHDPRACHI';
}
