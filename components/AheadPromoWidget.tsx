'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Sparkles, X } from 'lucide-react';
import {
  AHEAD_COURSE_URL,
  type AheadCoupon,
  pickRandomAheadCoupon,
  reportUniqueCouponCopy,
} from '../lib/aheadCoupon';

type DockSide = 'top' | 'left' | 'right';

interface DockState {
  dock: DockSide;
  /** Horizontal offset (px from left) when docked 'top', or vertical offset (px from top) when docked 'left'|'right'. */
  offset: number;
}

interface DragCoords {
  x: number;
  y: number;
}

const STORAGE_KEY = 'calcmethods-ahead-dock-v2';

function getHeaderBottom(): number {
  if (typeof document === 'undefined') return 56;
  const header = document.querySelector('header');
  if (!header) return window.innerWidth < 1024 ? 92 : 56;
  return Math.round(header.getBoundingClientRect().bottom);
}

/**
 * Snap-docked AheadOfficial promo widget:
 * - Dragging turns it into a free orb following the pointer.
 * - Releasing ALWAYS snaps strictly to Top (hanging by a thread under the navbar),
 *   Left Wall (flush left-edge pull-tab), or Right Wall (flush right-edge pull-tab).
 */
export function AheadPromoWidget() {
  const [couponCode, setCouponCode] = useState<AheadCoupon>('AHDGARV');
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [dockState, setDockState] = useState<DockState | null>(null);
  const [dragPos, setDragPos] = useState<DragCoords | null>(null);
  const [headerBottom, setHeaderBottom] = useState(56);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const widgetRef = useRef<HTMLDivElement | null>(null);

  const clampTopOffset = useCallback((x: number) => {
    const bw = 56;
    const minX = 20;
    const maxX = Math.max(minX, window.innerWidth - bw - 16);
    return Math.min(Math.max(minX, x), maxX);
  }, []);

  const clampSideOffset = useCallback((y: number, hBottom: number) => {
    const tabHeight = 52;
    const minY = hBottom + 14;
    const bottomReserve = window.innerWidth < 1024 ? 70 : 18;
    const maxY = Math.max(minY, window.innerHeight - tabHeight - bottomReserve);
    return Math.min(Math.max(minY, y), maxY);
  }, []);

  const syncDockLayout = useCallback(() => {
    const hb = getHeaderBottom();
    setHeaderBottom(hb);

    setDockState((prev) => {
      if (!prev) {
        // Default: hanging lantern near top-right on desktop, compact right-edge tab on phones
        if (window.innerWidth < 768) {
          return {
            dock: 'right',
            offset: clampSideOffset(Math.round(window.innerHeight * 0.62), hb),
          };
        }
        return {
          dock: 'top',
          offset: clampTopOffset(window.innerWidth - 76),
        };
      }
      if (prev.dock === 'top') {
        return { dock: 'top', offset: clampTopOffset(prev.offset) };
      }
      return { dock: prev.dock, offset: clampSideOffset(prev.offset, hb) };
    });
  }, [clampSideOffset, clampTopOffset]);

  useEffect(() => {
    const hb = getHeaderBottom();
    setHeaderBottom(hb);

    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DockState>;
        if (
          (parsed.dock === 'top' || parsed.dock === 'left' || parsed.dock === 'right') &&
          typeof parsed.offset === 'number'
        ) {
          setDockState({
            dock: parsed.dock,
            offset:
              parsed.dock === 'top'
                ? clampTopOffset(parsed.offset)
                : clampSideOffset(parsed.offset, hb),
          });
        } else {
          syncDockLayout();
        }
      } else {
        syncDockLayout();
      }
    } catch {
      syncDockLayout();
    }

    const onResize = () => syncDockLayout();
    const onScroll = () => setHeaderBottom(getHeaderBottom());
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [clampSideOffset, clampTopOffset, syncDockLayout]);

  const computeNearestDock = (boxX: number, boxY: number): DockState => {
    const hb = getHeaderBottom();
    setHeaderBottom(hb);
    const w = widgetRef.current?.offsetWidth || 56;
    const h = widgetRef.current?.offsetHeight || 56;
    const cx = boxX + w / 2;
    const cy = boxY + h / 2;

    const distLeft = cx;
    const distRight = Math.max(0, window.innerWidth - cx);
    // Top bar thread ceiling target (~34px below navbar bottom)
    const distTop = Math.max(0, cy - (hb + 36));

    // Prefer top only when closer to ceiling than either side wall (or dragged directly into header bar)
    const minDist = Math.min(distLeft, distRight, distTop);
    if (minDist === distTop) {
      return { dock: 'top', offset: clampTopOffset(cx - 28) };
    }
    if (distLeft <= distRight) {
      return { dock: 'left', offset: clampSideOffset(cy - 26, hb) };
    }
    return { dock: 'right', offset: clampSideOffset(cy - 26, hb) };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = widgetRef.current;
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
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      setPopoverOpen(false);
    }
    if (d.moved) {
      const bw = 56;
      const bh = 56;
      const nx = Math.min(Math.max(4, d.origX + dx), Math.max(4, window.innerWidth - bw - 4));
      const ny = Math.min(Math.max(4, d.origY + dy), Math.max(4, window.innerHeight - bh - 4));
      setDragPos({ x: nx, y: ny });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    try {
      widgetRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }

    if (d.moved) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      const snapped = computeNearestDock(d.origX + dx, d.origY + dy);
      setDragPos(null);
      setDockState(snapped);
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapped));
      } catch {
        // Ignore storage errors
      }
      return;
    }

    // Genuine click / tap toggles the coupon card
    setDragPos(null);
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

  const activeDock: DockState = dockState ?? { dock: 'top', offset: 1320 };
  const isDragging = dragPos !== null;

  // Smart dialog placement anchored right beside whichever edge hosts the snapped widget
  const getPopoverStyle = (): React.CSSProperties => {
    if (typeof window === 'undefined') return {};
    const cardW = Math.min(336, window.innerWidth - 24);
    if (activeDock.dock === 'top') {
      const left = Math.min(
        Math.max(12, activeDock.offset - cardW + 56),
        Math.max(12, window.innerWidth - cardW - 12)
      );
      return {
        top: `${headerBottom + 96}px`,
        left: `${left}px`,
      };
    }

    const top = Math.min(
      Math.max(headerBottom + 12, activeDock.offset - 40),
      Math.max(headerBottom + 12, window.innerHeight - 280)
    );
    if (activeDock.dock === 'left') {
      return { top: `${top}px`, left: '72px' };
    }
    return { top: `${top}px`, right: '72px' };
  };

  const wrapperPositionStyle: React.CSSProperties = isDragging
    ? { left: `${dragPos.x}px`, top: `${dragPos.y}px` }
    : activeDock.dock === 'top'
    ? { left: `${activeDock.offset}px`, top: `${headerBottom}px` }
    : activeDock.dock === 'left'
    ? { left: '0px', top: `${activeDock.offset}px` }
    : { right: '0px', top: `${activeDock.offset}px` };

  return (
    <>
      <div
        ref={widgetRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={wrapperPositionStyle}
        data-dock={isDragging ? 'dragging' : activeDock.dock}
        className={`fixed z-35 select-none touch-none ${
          isDragging
            ? 'cursor-grabbing scale-105'
            : 'cursor-grab transition-all duration-300 ease-out'
        }`}
        aria-label="AheadOfficial Course Offer (Drag to top thread or left/right edge to snap)"
      >
        {/* 1. Floating Orb while actively dragging */}
        {isDragging && (
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#0A1C4A] via-[#0B2E96] to-[#061233] border-2 border-[#26C6F9] shadow-[0_14px_32px_rgba(11,46,150,0.55)] flex items-center justify-center ring-4 ring-[#26C6F9]/25">
            <img
              src="/brand/ahead-icon.svg"
              alt="Ahead Course"
              className="w-7 h-7 rounded pointer-events-none"
              draggable={false}
            />
            <span className="absolute -bottom-1.5 px-1.5 py-[1px] rounded-full bg-[#26C6F9] text-[#061233] font-mono text-[8.5px] font-extrabold tracking-tight shadow">
              SNAP
            </span>
          </div>
        )}

        {/* 2. Top-Docked Hanging Medallion on a Thread */}
        {!isDragging && activeDock.dock === 'top' && (
          <div
            className="flex flex-col items-center motion-safe:animate-[aheadSway_4.5s_ease-in-out_infinite] hover:[animation-play-state:paused]"
            style={{ transformOrigin: 'top center' }}
          >
            {/* Anchor knot + taut thread touching bottom of navbar */}
            <div className="w-1.5 h-1.5 rounded-full bg-[#26C6F9] -mt-[3px] shadow-[0_0_6px_rgba(38,198,249,0.75)]" />
            <div className="w-[1.5px] h-7 sm:h-8 bg-gradient-to-b from-[#26C6F9] via-[#0B2E96] to-[#26C6F9]/90" />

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
              title="Hanging AheadOfficial offer • Drag to left/right edge or click for coupon"
              className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#0A1C4A] via-[#0B2E96] to-[#061233] border-2 border-[#26C6F9]/85 shadow-[0_10px_28px_rgba(11,46,150,0.45)] flex items-center justify-center hover:scale-105 transition-transform pointer-events-none"
            >
              <img
                src="/brand/ahead-icon.svg"
                alt="Ahead Course"
                className="w-6 h-6 sm:w-8 sm:h-8 rounded pointer-events-none"
                draggable={false}
              />
              <span className="absolute -bottom-1.5 px-1.5 py-[1px] rounded-full bg-[#26C6F9] text-[#061233] font-mono text-[8.5px] sm:text-[9px] font-extrabold tracking-tight shadow">
                OFFER
              </span>
            </button>
          </div>
        )}

        {/* 3. Left-Edge Connected Pull Tab */}
        {!isDragging && activeDock.dock === 'left' && (
          <button
            type="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setPopoverOpen((p) => !p);
              }
            }}
            title="AheadOfficial offer docked left • Drag to top or right edge, or click for coupon"
            className="flex items-center gap-2 pl-2 pr-3 py-2 rounded-l-none rounded-r-full bg-gradient-to-r from-[#061233] via-[#0B2E96] to-[#0A1C4A] border-2 border-l-0 border-[#26C6F9]/85 shadow-[6px_6px_22px_rgba(11,46,150,0.42)] hover:pl-3 transition-all pointer-events-none"
          >
            <span className="w-1 h-6 rounded-full bg-[#26C6F9] shrink-0" />
            <div className="flex flex-col items-center">
              <img
                src="/brand/ahead-icon.svg"
                alt="Ahead Course"
                className="w-6 h-6 rounded pointer-events-none"
                draggable={false}
              />
              <span className="mt-0.5 text-[7.5px] font-mono font-extrabold tracking-tight text-[#7DD3FC] leading-none">
                OFFER
              </span>
            </div>
          </button>
        )}

        {/* 4. Right-Edge Connected Pull Tab */}
        {!isDragging && activeDock.dock === 'right' && (
          <button
            type="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setPopoverOpen((p) => !p);
              }
            }}
            title="AheadOfficial offer docked right • Drag to top or left edge, or click for coupon"
            className="flex items-center gap-2 pl-3 pr-2 py-2 rounded-r-none rounded-l-full bg-gradient-to-l from-[#061233] via-[#0B2E96] to-[#0A1C4A] border-2 border-r-0 border-[#26C6F9]/85 shadow-[-6px_6px_22px_rgba(11,46,150,0.42)] hover:pr-3 transition-all pointer-events-none"
          >
            <div className="flex flex-col items-center">
              <img
                src="/brand/ahead-icon.svg"
                alt="Ahead Course"
                className="w-6 h-6 rounded pointer-events-none"
                draggable={false}
              />
              <span className="mt-0.5 text-[7.5px] font-mono font-extrabold tracking-tight text-[#7DD3FC] leading-none">
                OFFER
              </span>
            </div>
            <span className="w-1 h-6 rounded-full bg-[#26C6F9] shrink-0" />
          </button>
        )}
      </div>

      {/* Compact Coupon Popover Card anchored cleanly beside the current dock */}
      {popoverOpen && (
        <div
          style={getPopoverStyle()}
          className="fixed z-40 w-[calc(100vw-5.5rem)] max-w-[336px] rounded-2xl border border-[#26C6F9]/40 bg-[var(--bg-surface)] shadow-[0_20px_50px_rgba(6,18,51,0.35)] overflow-hidden"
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
                Drag to top thread or either side!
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
