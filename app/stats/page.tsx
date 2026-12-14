import type { Metadata } from 'next';
import { CouponStatsView } from '../../components/CouponStatsView';
import { getVercelTrafficStats } from '../../lib/vercelAnalytics';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Site Analytics',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function StatsPage() {
  const traffic = await getVercelTrafficStats();
  return <CouponStatsView traffic={traffic} />;
}
