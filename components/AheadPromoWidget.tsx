'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Sparkles, X } from 'lucide-react';
import {
  AHEAD_COURSE_URL,
  type AheadCoupon,
  pickRandomAheadCoupon,
  reportUniqueCouponCopy,
} from '../lib/aheadCoupon';

/**
 * Unobtrusive hanging medallion below the top bar promoting the Computational Methods
 * course on AheadOfficial with a fresh 50/50 coupon roll on each click.
 */
export function AheadPromoWidget() {
  const [couponCode, setCouponCode] = useState<AheadCoupon>('AHDGARV');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [balloonDismissed, setBalloonDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('ahead-balloon-hidden') === '1') {
        setBalloonDismissed(true);
      }
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const handleDismissBalloon = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBalloonDismissed(true);
    setPopoverOpen(false);
    try {
      window.sessionStorage.setItem('ahead-balloon-hidden', '1');
    } catch {
      // Ignore
    }
  };

  const handleTogglePopover = () => {
    setPopoverOpen((prev) => {
      const next = !prev;
      if (next) {
        setCouponCode(pickRandomAheadCoupon());
        setCopied(false);
      }
      return next;
    });
  };

  const handleCopyCoupon = async () => {
    reportUniqueCouponCopy(couponCode, 'floating');
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (balloonDismissed) return null;

  return (
    <>
      {/* Gentle Hanging Balloon / Lantern Medallion */}
      <div
        className="fixed top-[92px] md:top-14 right-3 md:right-5 z-25 flex flex-col items-center pointer-events-none select-none"
        aria-label="AheadOfficial Course Offer"
      >
        <div className="w-[1.5px] h-6 md:h-9 bg-gradient-to-b from-[#0B2E96] via-[#26C6F9] to-[#0B2E96] opacity-75" />

        <div className="relative pointer-events-auto group">
          <button
            type="button"
            onClick={handleTogglePopover}
            title="Computational Methods Full Course on AheadOfficial • Click for discount code"
            className="w-11 h-11 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-[#0A1C4A] via-[#0B2E96] to-[#061233] border-2 border-[#26C6F9]/80 shadow-[0_10px_28px_rgba(11,46,150,0.45)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform motion-safe:animate-[aheadSway_4.5s_ease-in-out_infinite] hover:[animation-play-state:paused]"
          >
            <img
              src="/brand/ahead-icon.svg"
              alt="Ahead Course"
              className="w-6 h-6 md:w-8 md:h-8 rounded"
            />
            <span className="absolute -bottom-1.5 px-1.5 py-[1px] rounded-full bg-[#26C6F9] text-[#061233] font-mono text-[8.5px] md:text-[9px] font-extrabold tracking-tight shadow">
              OFFER
            </span>
          </button>

          <button
            type="button"
            onClick={handleDismissBalloon}
            aria-label="Hide floating Ahead badge"
            title="Hide floating badge"
            className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#0F172A] border border-white/25 text-white/80 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
          >
            <X className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {/* Compact Floating Popover Card */}
      {popoverOpen && (
        <div
          className="fixed top-[156px] md:top-[124px] right-3 sm:right-6 z-40 w-[calc(100vw-1.5rem)] max-w-[336px] rounded-2xl border border-[#26C6F9]/40 bg-[var(--bg-surface)] shadow-[0_20px_50px_rgba(6,18,51,0.35)] overflow-hidden"
          role="dialog"
          aria-label="AheadOfficial Course Discount"
        >
          <div className="bg-gradient-to-r from-[#0A1C4A] via-[#0B2E96] to-[#0A1C4A] px-4 py-3 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/brand/ahead-icon.svg"
                alt="AheadOfficial"
                className="w-7 h-7 rounded-md shrink-0 ring-1 ring-[#26C6F9]/40"
              />
              <div className="min-w-0">
                <div className="font-grotesk font-bold text-sm leading-tight flex items-center gap-1">
                  AheadOfficial.in
                  <Sparkles className="w-3 h-3 text-[#26C6F9]" />
                </div>
                <div className="text-[11px] text-sky-200 truncate">
                  Computational Methods Video Course
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              aria-label="Close Ahead offer"
              className="p-1 rounded-full hover:bg-white/15 text-sky-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              Want complete unit-wise video lectures, full notes &amp; crash prep for{' '}
              <strong className="text-[var(--ink-primary)]">Computational Methods</strong> &amp; other
              IPU courses? Use this discount code at checkout:
            </p>

            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-dashed border-[#0B2E96]/45 bg-[#0B2E96]/5 dark:bg-[#26C6F9]/10">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                  Coupon Code
                </div>
                <div className="font-mono text-sm font-extrabold tracking-widest text-[#0B2E96] dark:text-[#38BDF8]">
                  {couponCode}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyCoupon}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0B2E96] hover:bg-[#0A1C4A] text-white'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                Have fun studying!
              </span>
              <a
                href={AHEAD_COURSE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#0A1C4A] to-[#0B2E96] hover:from-[#0B2E96] hover:to-[#1342C6] text-white text-xs font-semibold shadow-xs transition-all"
              >
                <img src="/brand/ahead-icon.svg" alt="" className="w-3.5 h-3.5 rounded-xs" />
                Visit AheadOfficial
                <ExternalLink className="w-3 h-3 text-[#7DD3FC]" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
