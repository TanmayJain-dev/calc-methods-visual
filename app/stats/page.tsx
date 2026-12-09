import type { Metadata } from 'next';
import { CouponStatsView } from '../../components/CouponStatsView';
import { getAllCouponCopyEvents } from '../../lib/couponAnalytics';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Coupon Analytics',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CouponStatsPage() {
  const { configured, events } = await getAllCouponCopyEvents();

  return <CouponStatsView configured={configured} events={events} />;
}
