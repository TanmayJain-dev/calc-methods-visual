import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  AHEAD_COUPONS,
  type AheadCoupon,
  type CouponCopySource,
} from '../../../lib/aheadCoupon';
import { recordUniqueCouponCopy } from '../../../lib/couponAnalytics';

const VISITOR_COOKIE = 'cm_vid';
const VALID_CODES = new Set<string>(AHEAD_COUPONS);

export async function POST(req: NextRequest) {
  let body: { code?: unknown; source?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_json' }, { status: 400 });
  }

  const rawCode = typeof body.code === 'string' ? body.code : '';
  const code: AheadCoupon = VALID_CODES.has(rawCode)
    ? (rawCode as AheadCoupon)
    : 'AHDGARV';
  const source: CouponCopySource = body.source === 'footer' ? 'footer' : 'floating';

  const existingVid = req.cookies.get(VISITOR_COOKIE)?.value;
  const visitorId = existingVid || crypto.randomUUID();

  const forwarded = req.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
  const userAgent = req.headers.get('user-agent') || 'unknown';

  try {
    const result = await recordUniqueCouponCopy({
      visitorId,
      code,
      source,
      ip,
      userAgent,
    });

    fetch('https://tjstats.vercel.app/api/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8', 'user-agent': userAgent },
      body: JSON.stringify({
        site: 'calcmethods',
        type: 'coupon',
        label: code,
        detail: `${source}${result.recorded ? '' : ' (repeat)'}`,
        path: '/',
        sessionId: visitorId.slice(0, 12),
      }),
      signal: AbortSignal.timeout(1500),
    }).catch(() => {});

    const res = NextResponse.json({ ok: true, ...result });
    if (!existingVid) {
      res.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 365,
        path: '/',
      });
    }
    return res;
  } catch (err) {
    console.error('[COUPON_COPY_ERROR]', err);
    return NextResponse.json({ ok: false, error: 'store_error' }, { status: 500 });
  }
}
