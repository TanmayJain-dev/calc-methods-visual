import type { Metadata } from 'next';
import { CouponStatsView } from '../../components/CouponStatsView';
import { getAllCouponCopyEvents } from '../../lib/couponAnalytics';
import { getVercelTrafficStats } from '../../lib/vercelAnalytics';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Analytics & Coupons',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CouponStatsPage() {
  const [{ configured: blobConfigured, events }, traffic] = await Promise.all([
    getAllCouponCopyEvents(),
    getVercelTrafficStats(),
  ]);

  return (
    <CouponStatsView
      blobConfigured={blobConfigured}
      events={events}
      traffic={traffic}
    />
  );
}
