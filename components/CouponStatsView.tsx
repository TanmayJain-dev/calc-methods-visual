'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Copy,
  RefreshCw,
  ShieldCheck,
  Users,
  Wifi,
} from 'lucide-react';
import { CalcMethodsLogo } from './CalcMethodsLogo';
import type { CouponCopyEvent } from '../lib/couponAnalytics';

interface CouponStatsViewProps {
  configured: boolean;
  events: CouponCopyEvent[];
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

export function CouponStatsView({ configured, events }: CouponStatsViewProps) {
  const [ignoreSameNetwork, setIgnoreSameNetwork] = useState(false);

  const summary = useMemo(() => {
    let activeEvents = events;

    if (ignoreSameNetwork) {
      // Keep the earliest event per network so repeat incognito/device checks on the same Wi-Fi count once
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

  return (
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--ink-primary)] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            <CalcMethodsLogo size="md" />
            <div>
              <h1 className="font-grotesk text-xl font-bold tracking-tight">
                Ahead Coupon Copy Analytics
              </h1>
              <p className="text-xs font-mono text-[var(--ink-muted)]">
                Unique user tracking · One count per person/browser
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              Back to Studio
            </Link>
          </div>
        </header>

        {!configured ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
            Vercel Blob environment variable (<code>BLOB_READ_WRITE_TOKEN</code>) is not attached to this deployment yet.
          </div>
        ) : (
          <>
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
            </section>

            <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h2 className="font-grotesk text-sm font-bold">
                  Recent Unique Copies (Last {summary.recent.length})
                </h2>
                <span className="text-[11px] font-mono text-[var(--ink-muted)] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  {ignoreSameNetwork
                    ? 'Counted once per network'
                    : 'Counted once per visitor'}
                </span>
              </div>

              {summary.recent.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  No coupon copies recorded yet. Click Copy Code on either the floating Ahead bubble or footer to test.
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
            </section>
          </>
        )}
      </div>
    </div>
  );
}
