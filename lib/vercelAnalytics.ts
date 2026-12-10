const VERCEL_PROJECT_ID = 'prj_gDya5a0AWRieXeS8gn6pIxtYJoSZ';
const VERCEL_TEAM_ID = 'team_Yd8keKh8OzPOh9modGqsEG4N';

export interface RouteBreakdown {
  route: string;
  visitors: number;
  pageviews: number;
}

export interface DeviceBreakdown {
  deviceType: string;
  visitors: number;
  pageviews: number;
}

export interface ReferrerBreakdown {
  referrer: string;
  visitors: number;
  pageviews: number;
}

export interface DailyTrafficPoint {
  date: string;
  visitors: number;
  pageviews: number;
}

export interface VercelTrafficStats {
  configured: boolean;
  error?: string;
  totalVisitors: number;
  totalPageviews: number;
  last7Visitors: number;
  last7Pageviews: number;
  homeVisitors: number;
  studioVisitors: number;
  routes: RouteBreakdown[];
  devices: DeviceBreakdown[];
  referrers: ReferrerBreakdown[];
  daily: DailyTrafficPoint[];
}

async function fetchVercelAnalyticsJson(
  path: string,
  params: Record<string, string | string[]>,
  token: string
): Promise<unknown> {
  const qs = new URLSearchParams();
  qs.set('projectId', VERCEL_PROJECT_ID);
  qs.set('teamId', VERCEL_TEAM_ID);
  for (const [k, v] of Object.entries(params)) {
    if (Array.isArray(v)) {
      v.forEach((item) => qs.append(k, item));
    } else {
      qs.set(k, v);
    }
  }

  const res = await fetch(`https://api.vercel.com${path}?${qs.toString()}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Vercel Analytics API ${res.status}`);
  }
  return res.json();
}

type RawRow = Record<string, unknown>;

function readRows(payload: unknown): RawRow[] {
  if (!payload || typeof payload !== 'object') return [];
  const obj = payload as Record<string, unknown>;
  if (Array.isArray(obj.data)) return obj.data as RawRow[];
  if (obj.result && typeof obj.result === 'object') {
    const inner = obj.result as Record<string, unknown>;
    if (Array.isArray(inner.data)) return inner.data as RawRow[];
  }
  return [];
}

function readTotals(payload: unknown): { visitors: number; pageviews: number } {
  if (!payload || typeof payload !== 'object') return { visitors: 0, pageviews: 0 };
  const obj = payload as Record<string, unknown>;
  const target = (obj.data && typeof obj.data === 'object'
    ? obj.data
    : obj.result && typeof obj.result === 'object' && (obj.result as Record<string, unknown>).data
    ? (obj.result as Record<string, unknown>).data
    : obj) as Record<string, unknown>;

  return {
    visitors: Number(target.visitors ?? target.count ?? 0) || 0,
    pageviews: Number(target.pageviews ?? target.count ?? 0) || 0,
  };
}

/**
 * Fetches live Visitors, Pageviews, Routes, Devices, Referrers, and 7-day trend
 * from Vercel Web Analytics when VERCEL_ANALYTICS_TOKEN (or VERCEL_API_TOKEN) is set.
 */
export async function getVercelTrafficStats(): Promise<VercelTrafficStats> {
  const token =
    process.env.VERCEL_ANALYTICS_TOKEN || process.env.VERCEL_API_TOKEN;

  const empty: VercelTrafficStats = {
    configured: Boolean(token),
    totalVisitors: 0,
    totalPageviews: 0,
    last7Visitors: 0,
    last7Pageviews: 0,
    homeVisitors: 0,
    studioVisitors: 0,
    routes: [],
    devices: [],
    referrers: [],
    daily: [],
  };

  if (!token) return empty;

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const since30 = thirtyDaysAgo.toISOString();
  const since7 = sevenDaysAgo.toISOString();
  const until = tomorrow.toISOString();

  try {
    const [allTotalsRes, sevenTotalsRes, routesRes, devicesRes, refRes, dailyRes] =
      await Promise.all([
        fetchVercelAnalyticsJson('/v1/query/web-analytics/visits/count', {}, token),
        fetchVercelAnalyticsJson(
          '/v1/query/web-analytics/visits/count',
          { since: since7, until },
          token
        ),
        fetchVercelAnalyticsJson(
          '/v1/query/web-analytics/visits/aggregate',
          { by: ['route'], since: since30, until, limit: '10' },
          token
        ),
        fetchVercelAnalyticsJson(
          '/v1/query/web-analytics/visits/aggregate',
          { by: ['deviceType'], since: since30, until, limit: '5' },
          token
        ),
        fetchVercelAnalyticsJson(
          '/v1/query/web-analytics/visits/aggregate',
          { by: ['referrerHostname'], since: since30, until, limit: '8' },
          token
        ),
        fetchVercelAnalyticsJson(
          '/v1/query/web-analytics/visits/aggregate',
          { by: ['day'], since: since7, until, limit: '10' },
          token
        ),
      ]);

    const allTotals = readTotals(allTotalsRes);
    const sevenTotals = readTotals(sevenTotalsRes);

    const routes: RouteBreakdown[] = readRows(routesRes)
      .map((r) => ({
        route: String(r.route || '/'),
        visitors: Number(r.visitors ?? 0) || 0,
        pageviews: Number(r.pageviews ?? 0) || 0,
      }))
      .sort((a, b) => b.visitors - a.visitors);

    const devices: DeviceBreakdown[] = readRows(devicesRes)
      .map((r) => ({
        deviceType: String(r.deviceType || 'unknown'),
        visitors: Number(r.visitors ?? 0) || 0,
        pageviews: Number(r.pageviews ?? 0) || 0,
      }))
      .sort((a, b) => b.visitors - a.visitors);

    const referrers: ReferrerBreakdown[] = readRows(refRes)
      .map((r) => ({
        referrer: String(r.referrerHostname || 'Direct / WhatsApp'),
        visitors: Number(r.visitors ?? 0) || 0,
        pageviews: Number(r.pageviews ?? 0) || 0,
      }))
      .sort((a, b) => b.visitors - a.visitors);

    const daily: DailyTrafficPoint[] = readRows(dailyRes)
      .map((r) => ({
        date: String(r.timestamp || r.day || '').slice(0, 10),
        visitors: Number(r.visitors ?? 0) || 0,
        pageviews: Number(r.pageviews ?? 0) || 0,
      }))
      .filter((d) => d.date)
      .sort((a, b) => a.date.localeCompare(b.date));

    const homeVisitors = routes.find((r) => r.route === '/')?.visitors ?? 0;
    const studioVisitors = routes.find((r) => r.route === '/studio')?.visitors ?? 0;

    return {
      configured: true,
      totalVisitors: allTotals.visitors,
      totalPageviews: allTotals.pageviews,
      last7Visitors: sevenTotals.visitors,
      last7Pageviews: sevenTotals.pageviews,
      homeVisitors,
      studioVisitors,
      routes,
      devices,
      referrers,
      daily,
    };
  } catch (err) {
    return {
      ...empty,
      configured: true,
      error: err instanceof Error ? err.message : 'Failed to fetch Vercel Analytics',
    };
  }
}
