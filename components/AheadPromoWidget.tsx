'use client';

import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Sparkles, X } from 'lucide-react';

const COUPON_CODE = 'AHDGARV';
const AHEAD_URL = 'https://aheadofficial.in';

export function AheadBrandButton({
  onClick,
  compact = false,
}: {
  onClick?: () => void;
  compact?: boolean;
}) {
  const classes =
    'inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0A1C4A] to-[#0B2E96] hover:from-[#0B2E96] hover:to-[#1342C6] text-white font-semibold shadow-sm border border-[#26C6F9]/35 transition-all hover:shadow-[0_0_12px_rgba(38,198,249,0.35)] shrink-0';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title="Full GGSIPU Courses on AheadOfficial — Use code AHDGARV"
        className={`${classes} ${compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs'}`}
      >
        <img
          src="/brand/ahead-icon.svg"
          alt="Ahead"
          className="w-4 h-4 rounded-sm shrink-0"
        />
        <span className={compact ? 'hidden sm:inline tracking-tight' : 'tracking-tight'}>
          Ahead
        </span>
      </button>
    );
  }

  return (
    <a
      href={AHEAD_URL}
      target="_blank"
      rel="noopener noreferrer"
      title="Full GGSIPU Courses on AheadOfficial.in — Code: AHDGARV"
      className={`${classes} px-3.5 py-2 text-xs`}
    >
      <img
        src="/brand/ahead-icon.svg"
        alt="Ahead"
        className="w-4 h-4 rounded-sm shrink-0"
      />
      <span className="tracking-tight">Ahead</span>
      <ExternalLink className="w-3 h-3 text-[#7DD3FC]" />
    </a>
  );
}

interface AheadPromoWidgetProps {
  externalOpen?: boolean;
  onExternalClose?: () => void;
}

/**
 * Unobtrusive "hanging Diwali lantern / medallion" floating promo on desktop & tablet,
 * expandable popover triggered by either the hanging medallion or the navbar Ahead button.
 */
export function AheadPromoWidget({
  externalOpen = false,
  onExternalClose,
}: AheadPromoWidgetProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [balloonDismissed, setBalloonDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (externalOpen) {
      setPopoverOpen(true);
    }
  }, [externalOpen]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('ahead-balloon-hidden') === '1') {
        setBalloonDismissed(true);
      }
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const handleClosePopover = () => {
    setPopoverOpen(false);
    onExternalClose?.();
  };

  const handleDismissBalloon = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBalloonDismissed(true);
    setPopoverOpen(false);
    onExternalClose?.();
    try {
      window.sessionStorage.setItem('ahead-balloon-hidden', '1');
    } catch {
      // Ignore
    }
  };

  const handleCopyCoupon = async () => {
    try {
      await navigator.clipboard.writeText(COUPON_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      {/* Gentle Hanging Balloon / Lantern Medallion attached cleanly under active navbar */}
      {!balloonDismissed && (
        <div
          className="fixed top-[92px] md:top-14 right-3 md:right-5 z-25 flex flex-col items-center pointer-events-none select-none"
          aria-label="AheadOfficial Course Offer"
        >
          {/* Thin top string hanging down from navbar */}
          <div className="w-[1.5px] h-5 md:h-8 bg-gradient-to-b from-[#0B2E96] via-[#26C6F9] to-[#0B2E96] opacity-75" />

          {/* Hanging circular balloon medallion */}
          <div className="relative pointer-events-auto group">
            <button
              type="button"
              onClick={() => setPopoverOpen((prev) => !prev)}
              title="Full IPU Courses on AheadOfficial • Click for AHDGARV discount code"
              className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-[#0A1C4A] via-[#0B2E96] to-[#061233] border-2 border-[#26C6F9]/75 shadow-[0_8px_24px_rgba(11,46,150,0.45)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform motion-safe:animate-[aheadSway_4.5s_ease-in-out_infinite] hover:[animation-play-state:paused]"
            >
              <img
                src="/brand/ahead-icon.svg"
                alt="Ahead Courses"
                className="w-5 h-5 md:w-6 md:h-6 rounded"
              />
              <span className="absolute -bottom-1.5 px-1.5 py-[1px] rounded-full bg-[#26C6F9] text-[#061233] font-mono text-[8px] font-extrabold tracking-tight shadow">
                OFFER
              </span>
            </button>

            <button
              type="button"
              onClick={handleDismissBalloon}
              aria-label="Hide floating Ahead badge"
              title="Hide floating badge"
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#0F172A] border border-white/25 text-white/80 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      )}

      {/* Compact Floating Popover Card (Non-blocking, dismissible) */}
      {popoverOpen && (
        <div
          className="fixed top-[148px] md:top-28 right-3 sm:right-6 z-40 w-[calc(100vw-1.5rem)] max-w-[330px] rounded-2xl border border-[#26C6F9]/40 bg-[var(--bg-surface)] shadow-[0_20px_50px_rgba(6,18,51,0.35)] overflow-hidden"
          role="dialog"
          aria-label="AheadOfficial Partner Discount"
        >
          {/* Ahead Blue Top Banner */}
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
                  Complete IPU B.Tech Video Courses
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClosePopover}
              aria-label="Close Ahead offer"
              className="p-1 rounded-full hover:bg-white/15 text-sky-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <p className="text-xs sm:text-[13px] text-[var(--ink-secondary)] leading-relaxed">
              Want complete unit-wise video lectures, full notes &amp; crash prep for{' '}
              <strong className="text-[var(--ink-primary)]">every IPU subject</strong>? Build your
              course on Ahead and use this discount code at checkout:
            </p>

            {/* Interactive Copy Coupon Strip */}
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-dashed border-[#0B2E96]/45 bg-[#0B2E96]/5 dark:bg-[#26C6F9]/10">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                  Coupon Code
                </div>
                <div className="font-mono text-sm font-extrabold tracking-widest text-[#0B2E96] dark:text-[#38BDF8]">
                  {COUPON_CODE}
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
                href={AHEAD_URL}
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
