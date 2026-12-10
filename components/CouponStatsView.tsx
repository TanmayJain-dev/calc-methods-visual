'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tag,
  TrendingUp,
  Users,
  Wifi,
} from 'lucide-react';
import { CalcMethodsLogo } from './CalcMethodsLogo';
import type { CouponCopyEvent } from '../lib/couponAnalytics';
import type { VercelTrafficStats } from '../lib/vercelAnalytics';

interface CouponStatsViewProps {
  blobConfigured: boolean;
  events: CouponCopyEvent[];
  traffic: VercelTrafficStats;
}

function formatIst(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CouponStatsView({
  blobConfigured,
  events,
  traffic,
}: CouponStatsViewProps) {
  const [ignoreSameNetwork, setIgnoreSameNetwork] = useState(false);

  const summary = useMemo(() => {
    let activeEvents = events;

    if (ignoreSameNetwork) {
      const oldestFirst = [...events].sort((a, b) =>
        a.uploadedAt.localeCompare(b.uploadedAt)
      );
      const seenNets = new Set<string>();
      const uniqueNetEvents: CouponCopyEvent[] = [];
      for (const ev of oldestFirst) {
        if (!seenNets.has(ev.netTag)) {
          seenNets.add(ev.netTag);
          uniqueNetEvents.push(ev);
        }
      }
      activeEvents = uniqueNetEvents.sort((a, b) =>
        b.uploadedAt.localeCompare(a.uploadedAt)
      );
    }

    const byCode = { AHDGARV: 0, AHDPRACHI: 0 };
    const bySource = { floating: 0, footer: 0 };
    const totalNetworks = new Set<string>();

    for (const ev of events) {
      totalNetworks.add(ev.netTag);
    }
    for (const ev of activeEvents) {
      byCode[ev.code] += 1;
      bySource[ev.source] += 1;
    }

    return {
      activeCount: activeEvents.length,
      totalBrowserCount: events.length,
      uniqueNetworksCount: totalNetworks.size,
      hiddenCount: events.length - activeEvents.length,
      byCode,
      bySource,
      recent: activeEvents.slice(0, 50),
    };
  }, [events, ignoreSameNetwork]);

  const landingToStudioPct =
    traffic.homeVisitors > 0
      ? Math.round((traffic.studioVisitors / traffic.homeVisitors) * 100)
      : 0;

  const couponCopyRatePct =
    traffic.studioVisitors > 0
      ? ((summary.activeCount / traffic.studioVisitors) * 100).toFixed(1)
      : null;

  const maxDailyVisitors = Math.max(
    1,
    ...traffic.daily.map((d) => d.visitors)
  );
  const totalDeviceVisitors = Math.max(
    1,
    traffic.devices.reduce((acc, d) => acc + d.visitors, 0)
  );

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--ink-primary)] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-main)] pb-4">
          <div className="flex items-center gap-3">
            <CalcMethodsLogo size="md" />
            <div>
              <h1 className="font-grotesk text-xl font-bold tracking-tight">
                CalcMethods Analytics
              </h1>
              <p className="text-xs font-mono text-[var(--ink-muted)]">
                Visitors, Funnel Conversion &amp; Ahead Coupon Tracking
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://vercel.com/tanmay-jain-dev/calc-methods-visual/analytics"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-medium hover:border-[var(--accent)] transition-colors"
            >
              <span>Vercel Analytics</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://analytics.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-medium hover:border-[var(--accent)] transition-colors"
            >
              <span>GA4 (G-S23Q4YKQMC)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="/stats"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-xs font-medium hover:border-[var(--accent)] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </a>
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-semibold hover:brightness-110 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Studio
            </Link>
          </div>
        </header>

        {/* SECTION 1: VISITORS & TRAFFIC */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="font-grotesk text-base font-bold">
                1. Visitors &amp; Traffic (Last 30 Days)
              </h2>
            </div>
            <span className="text-[11px] font-mono text-[var(--ink-muted)]">
              Source: Vercel Web Analytics
            </span>
          </div>

          {!traffic.configured ? (
            <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="font-grotesk text-sm font-bold">
                  Connect live Visitors &amp; Funnel directly into this page
                </div>
                <p className="text-xs text-[var(--ink-secondary)] max-w-2xl leading-relaxed">
                  Create a read-only token at{' '}
                  <span className="font-mono font-semibold">vercel.com/account/tokens</span>{' '}
                  and add{' '}
                  <code className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] font-mono">
                    VERCEL_ANALYTICS_TOKEN
                  </code>{' '}
                  in Vercel Project Env Vars (then redeploy) to show live Visitors,{' '}
                  <code>/ → /studio</code> conversion, Mobile/Desktop split, and Referrers right here.
                </p>
              </div>
              <a
                href="https://vercel.com/tanmay-jain-dev/calc-methods-visual/analytics"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-surface)] text-xs font-semibold shrink-0 hover:opacity-90"
              >
                <span>Open Vercel Analytics</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : traffic.error ? (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs font-mono">
              Could not load Vercel Web Analytics ({traffic.error}). Check{' '}
              <code>VERCEL_ANALYTICS_TOKEN</code> permissions or view directly in Vercel Analytics.
            </div>
          ) : (
            <div className="space-y-4">
              {/* 4 Traffic KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Total Visitors
                  </div>
                  <div className="mt-2 font-grotesk text-3xl font-bold tabular-nums">
                    {traffic.totalVisitors}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                    {traffic.last7Visitors} in last 7 days
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    Pageviews
                  </div>
                  <div className="mt-2 font-grotesk text-3xl font-bold tabular-nums">
                    {traffic.totalPageviews}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                    {traffic.totalVisitors > 0
                      ? `${(traffic.totalPageviews / traffic.totalVisitors).toFixed(1)} views / visitor`
                      : '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Home &rarr; Studio
                  </div>
                  <div className="mt-2 font-grotesk text-3xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {landingToStudioPct}%
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                    {traffic.studioVisitors} entered / {traffic.homeVisitors} landed
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Devices
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {traffic.devices.slice(0, 2).map((d) => {
                      const pct = Math.round((d.visitors / totalDeviceVisitors) * 100);
                      return (
                        <div key={d.deviceType} className="text-xs font-mono">
                          <div className="flex justify-between mb-0.5">
                            <span className="capitalize">{d.deviceType}</span>
                            <span className="font-bold tabular-nums">{pct}% ({d.visitors})</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--accent)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 7-Day Daily Bars + Routes & Referrers */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-3">
                  <div className="text-xs font-grotesk font-bold">Daily Visitors (Last 7d)</div>
                  <div className="flex items-end gap-2 h-24 pt-2">
                    {traffic.daily.map((d) => {
                      const hPct = Math.max(8, Math.round((d.visitors / maxDailyVisitors) * 100));
                      return (
                        <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] font-mono text-[var(--ink-muted)] tabular-nums">
                            {d.visitors}
                          </span>
                          <div className="w-full h-14 flex items-end">
                            <div
                              className="w-full rounded-t bg-[var(--accent)]/85"
                              style={{ height: `${hPct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                            {d.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2.5">
                  <div className="text-xs font-grotesk font-bold">Top Pages</div>
                  <div className="space-y-1.5 text-xs font-mono">
                    {traffic.routes.slice(0, 4).map((r) => (
                      <div key={r.route} className="flex justify-between gap-2">
                        <span className="truncate text-[var(--ink-secondary)]">{r.route}</span>
                        <span className="font-bold tabular-nums shrink-0">
                          {r.visitors} ({r.pageviews} views)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 space-y-2.5">
                  <div className="text-xs font-grotesk font-bold flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Top Sources
                  </div>
                  <div className="space-y-1.5 text-xs font-mono">
                    {traffic.referrers.slice(0, 4).map((ref) => (
                      <div key={ref.referrer} className="flex justify-between gap-2">
                        <span className="truncate text-[var(--ink-secondary)]">
                          {ref.referrer}
                        </span>
                        <span className="font-bold tabular-nums shrink-0">
                          {ref.visitors} visitors
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: COUPONS & CONVERSION */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#0B2E96] dark:text-[#38BDF8]" />
              <h2 className="font-grotesk text-base font-bold">
                2. Ahead Coupons &amp; Usage
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setIgnoreSameNetwork((prev) => !prev)}
              aria-pressed={ignoreSameNetwork}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                ignoreSameNetwork
                  ? 'bg-[#0B2E96] text-white border-[#0B2E96] shadow-xs'
                  : 'border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent)]'
              }`}
              title="Count each distinct network/device only once"
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>Ignore Same Network</span>
              {summary.hiddenCount > 0 && ignoreSameNetwork && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-mono">
                  -{summary.hiddenCount}
                </span>
              )}
            </button>
          </div>

          {!blobConfigured ? (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
              Vercel Blob environment variable (<code>BLOB_READ_WRITE_TOKEN</code>) is not attached to this deployment yet.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Unique People
                  </div>
                  <div className="mt-2 font-grotesk text-3xl font-bold tabular-nums">
                    {summary.activeCount}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                    {ignoreSameNetwork
                      ? `1 per network (${summary.totalBrowserCount} total browsers)`
                      : couponCopyRatePct
                      ? `${couponCopyRatePct}% of Studio visitors`
                      : `${summary.uniqueNetworksCount} unique network${summary.uniqueNetworksCount === 1 ? '' : 's'}`}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                    Code: AHDGARV
                  </div>
                  <div className="mt-2 font-grotesk text-3xl font-bold tabular-nums text-[#0B2E96] dark:text-[#38BDF8]">
                    {summary.byCode.AHDGARV}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                    Unique copies
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                    Code: AHDPRACHI
                  </div>
                  <div className="mt-2 font-grotesk text-3xl font-bold tabular-nums text-[#0B2E96] dark:text-[#38BDF8]">
                    {summary.byCode.AHDPRACHI}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                    Unique copies
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Copy className="w-3.5 h-3.5 text-emerald-500" />
                    Placement
                  </div>
                  <div className="mt-2 text-sm font-mono space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[var(--ink-muted)]">Floating Icon</span>
                      <span className="font-bold tabular-nums">{summary.bySource.floating}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--ink-muted)]">Footer Card</span>
                      <span className="font-bold tabular-nums">{summary.bySource.footer}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
                <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="font-grotesk text-sm font-bold">
                    Recent Unique Copies (Last {summary.recent.length})
                  </h3>
                  <span className="text-[11px] font-mono text-[var(--ink-muted)] inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    {ignoreSameNetwork
                      ? 'Counted once per network'
                      : 'Counted once per visitor'}
                  </span>
                </div>

                {summary.recent.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                    No coupon copies recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-[var(--bg-workspace)] text-[var(--ink-muted)] border-b border-[var(--border-subtle)]">
                        <tr>
                          <th className="px-4 py-2.5">Time (IST)</th>
                          <th className="px-4 py-2.5">Coupon</th>
                          <th className="px-4 py-2.5">Placement</th>
                          <th className="px-4 py-2.5">User ID</th>
                          <th className="px-4 py-2.5">Network</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {summary.recent.map((row) => (
                          <tr key={`${row.visitorHash}-${row.uploadedAt}`}>
                            <td className="px-4 py-2.5 whitespace-nowrap">
                              {formatIst(row.uploadedAt)}
                            </td>
                            <td className="px-4 py-2.5 font-bold text-[#0B2E96] dark:text-[#38BDF8]">
                              {row.code}
                            </td>
                            <td className="px-4 py-2.5">
                              {row.source === 'floating' ? 'Floating Bubble' : 'Footer Card'}
                            </td>
                            <td className="px-4 py-2.5 text-[var(--ink-muted)]">
                              {row.visitorHash.slice(0, 8)}
                            </td>
                            <td className="px-4 py-2.5 text-[var(--ink-muted)]">
                              #{row.netTag.slice(0, 6)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
