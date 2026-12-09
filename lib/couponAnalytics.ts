import crypto from 'crypto';
import { BlobError, list, put } from '@vercel/blob';
import type { AheadCoupon, CouponCopySource } from './aheadCoupon';

const LOCK_PREFIX = 'coupon-copies/v1/lock/';
const EVENTS_PREFIX = 'coupon-copies/v1/events/';

export interface CouponCopyEvent {
  visitorHash: string;
  code: AheadCoupon;
  source: CouponCopySource;
  netTag: string;
  uploadedAt: string;
}

export function hashVisitorId(visitorId: string): string {
  return crypto.createHash('sha256').update(visitorId).digest('hex').slice(0, 24);
}

/**
 * Hashes client IP only so multiple devices on the same Wi-Fi/network share one netTag.
 */
export function computeNetTag(ip: string): string {
  return crypto
    .createHash('sha256')
    .update(ip)
    .digest('hex')
    .slice(0, 10);
}

/**
 * Atomically records a single coupon copy per visitorHash via allowOverwrite: false.
 */
export async function recordUniqueCouponCopy(params: {
  visitorId: string;
  code: AheadCoupon;
  source: CouponCopySource;
  ip: string;
  userAgent: string;
}): Promise<{ recorded: boolean; reason?: string }> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return { recorded: false, reason: 'storage_not_configured' };
  }

  const visitorHash = hashVisitorId(params.visitorId);
  const netTag = computeNetTag(params.ip);
  const lockPath = `${LOCK_PREFIX}${visitorHash}.txt`;

  try {
    await put(lockPath, '1', {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: 'text/plain',
    });
  } catch (err) {
    if (err instanceof BlobError) {
      return { recorded: false, reason: 'already_counted' };
    }
    throw err;
  }

  const eventPath = `${EVENTS_PREFIX}${visitorHash}__${params.code}__${params.source}__${netTag}.txt`;
  const ts = new Date().toISOString();

  await put(eventPath, ts, {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType: 'text/plain',
  });

  console.log('[COUPON_COPY_UNIQUE]', {
    code: params.code,
    source: params.source,
    visitorHash,
    netTag,
    ts,
  });

  return { recorded: true };
}

/**
 * Reads all unique coupon copy events in a single list() call by decoding structured pathnames.
 */
export async function getAllCouponCopyEvents(): Promise<{
  configured: boolean;
  events: CouponCopyEvent[];
}> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return { configured: false, events: [] };
  }

  const events: CouponCopyEvent[] = [];
  let cursor: string | undefined;

  do {
    const res = await list({
      prefix: EVENTS_PREFIX,
      limit: 1000,
      cursor,
    });

    for (const blob of res.blobs) {
      const leaf = blob.pathname.slice(EVENTS_PREFIX.length).replace(/\.txt$/, '');
      const [visitorHash, rawCode, rawSource, netTag] = leaf.split('__');
      const code: AheadCoupon = rawCode === 'AHDPRACHI' ? 'AHDPRACHI' : 'AHDGARV';
      const source: CouponCopySource = rawSource === 'footer' ? 'footer' : 'floating';

      events.push({
        visitorHash: visitorHash || 'unknown',
        code,
        source,
        netTag: netTag || 'unknown',
        uploadedAt: blob.uploadedAt.toISOString(),
      });
    }

    cursor = res.hasMore ? res.cursor : undefined;
  } while (cursor);

  events.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  return { configured: true, events };
}
