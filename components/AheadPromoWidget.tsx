'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, GripHorizontal, Sparkles, X } from 'lucide-react';
import {
  AHEAD_COURSE_URL,
  type AheadCoupon,
  pickRandomAheadCoupon,
  reportUniqueCouponCopy,
} from '../lib/aheadCoupon';

interface Pos {
  x: number;
  y: number;
}

const STORAGE_KEY = 'calcmethods-ahead-bubble-pos-v1';

/**
 * Draggable AheadOfficial medallion promo bubble.
 * Can be dragged freely anywhere inside the viewport (desktop + touch),
 * cleanly anchors the coupon popup inside screen bounds, and stays visible.
 */
export function AheadPromoWidget() {
  const [couponCode, setCouponCode] = useState<AheadCoupon>('AHDGARV');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const clampPos = (x: number, y: number, snapEdge = false): Pos => {
    const bw = bubbleRef.current?.offsetWidth || 56;
    const bh = bubbleRef.current?.offsetHeight || 56;
    const bottomReserve = window.innerWidth < 1024 ? 66 : 10;
    const maxX = Math.max(8, window.innerWidth - bw - 8);
    const maxY = Math.max(8, window.innerHeight - bh - bottomReserve);
    let nx = Math.min(Math.max(8, x), maxX);
    if (snapEdge) {
      if (nx <= 22) nx = 10;
      else if (maxX - nx <= 22) nx = maxX;
    }
    return {
      x: nx,
      y: Math.min(Math.max(8, y), maxY),
    };
  };

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
          setPos(clampPos(parsed.x, parsed.y));
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    const handleResize = () => {
      setPos((prev) => (prev ? clampPos(prev.x, prev.y) : prev));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = bubbleRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > 5) {
      d.moved = true;
      setIsDragging(true);
    }
    if (d.moved) {
      setPos(clampPos(d.origX + dx, d.origY + dy));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    try {
      bubbleRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }

    if (d.moved) {
      setIsDragging(false);
      setPos((curr) => {
        const snapped = curr ? clampPos(curr.x, curr.y, true) : curr;
        if (snapped) {
          try {
            window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapped));
          } catch {
            // Ignore storage errors
          }
        }
        return snapped;
      });
      return;
    }

    // Genuine tap / click toggles popover and rolls 50/50 coupon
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

  // Compute smart viewport-safe popup placement relative to current bubble position
  const getPopoverStyle = (): React.CSSProperties | undefined => {
    if (!pos || typeof window === 'undefined') return undefined;
    const openRightSide = pos.x < window.innerWidth / 2;
    const openBelow = pos.y < window.innerHeight / 2;
    const top = openBelow ? Math.min(pos.y + 68, window.innerHeight - 270) : undefined;
    const bottom = !openBelow ? Math.min(window.innerHeight - pos.y + 12, window.innerHeight - 270) : undefined;
    return {
      top: top !== undefined ? Math.max(12, top) : undefined,
      bottom: bottom !== undefined ? Math.max(12, bottom) : undefined,
      left: openRightSide ? Math.max(12, Math.min(pos.x, window.innerWidth - 348)) : undefined,
      right: !openRightSide ? Math.max(12, Math.min(window.innerWidth - pos.x - 56, window.innerWidth - 348)) : undefined,
    };
  };

  return (
    <>
      {/* Movable Bubble (default anchored bottom-right on phones, top-right lantern on desktop until dragged) */}
      <div
        ref={bubbleRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={
          pos
            ? { left: `${pos.x}px`, top: `${pos.y}px` }
            : undefined
        }
        className={`fixed z-35 flex flex-col items-center select-none touch-none ${
          isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab'
        } ${
          pos
            ? ''
            : 'bottom-16 right-3 md:bottom-auto md:top-14 md:right-5'
        }`}
        aria-label="AheadOfficial Course Offer (Drag to move anywhere, tap to open)"
      >
        {!pos && (
          <div className="hidden md:block w-[1.5px] h-8 bg-gradient-to-b from-[#0B2E96] via-[#26C6F9] to-[#0B2E96] opacity-75 pointer-events-none" />
        )}

        <div className="relative group">
          <button
            type="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setPopoverOpen((p) => {
                  const next = !p;
                  if (next) {
                    setCouponCode(pickRandomAheadCoupon());
                    setCopied(false);
                  }
                  return next;
                });
              }
            }}
            title="Drag anywhere or click for AheadOfficial discount code"
            className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-[#0A1C4A] via-[#0B2E96] to-[#061233] border-2 border-[#26C6F9]/80 shadow-[0_10px_28px_rgba(11,46,150,0.45)] flex items-center justify-center hover:scale-105 transition-transform motion-safe:animate-[aheadSway_4.5s_ease-in-out_infinite] hover:[animation-play-state:paused] pointer-events-none"
          >
            <img
              src="/brand/ahead-icon.svg"
              alt="Ahead Course"
              className="w-6 h-6 md:w-8 md:h-8 rounded pointer-events-none"
              draggable={false}
            />
            <span className="absolute -bottom-1.5 px-1.5 py-[1px] rounded-full bg-[#26C6F9] text-[#061233] font-mono text-[8.5px] md:text-[9px] font-extrabold tracking-tight shadow">
              OFFER
            </span>
          </button>

          {/* Subtle drag affordance chip on hover */}
          <span
            className="hidden sm:flex items-center justify-center absolute -top-2 -left-1 w-5 h-5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--ink-muted)] shadow-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
            aria-hidden="true"
          >
            <GripHorizontal className="w-3 h-3" />
          </span>
        </div>
      </div>

      {/* Compact Floating Popover Card */}
      {popoverOpen && (
        <div
          style={getPopoverStyle()}
          className={`fixed z-40 w-[calc(100vw-1.5rem)] max-w-[336px] rounded-2xl border border-[#26C6F9]/40 bg-[var(--bg-surface)] shadow-[0_20px_50px_rgba(6,18,51,0.35)] overflow-hidden ${
            pos ? '' : 'bottom-[124px] md:bottom-auto md:top-[124px] right-3 sm:right-6'
          }`}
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
                Tip: Drag the bubble anywhere!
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
