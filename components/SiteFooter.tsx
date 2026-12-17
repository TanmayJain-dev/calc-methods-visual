'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, ExternalLink } from 'lucide-react';
import { CalcMethodsLogo } from './CalcMethodsLogo';
import {
  AHEAD_COURSE_URL,
  type AheadCoupon,
  pickRandomAheadCoupon,
  reportUniqueCouponCopy,
} from '../lib/aheadCoupon';

export function SiteFooter({ className = 'mt-10', showAheadBranding = true }: { className?: string; showAheadBranding?: boolean }) {
  const [couponCode, setCouponCode] = useState<AheadCoupon | null>(null);
  const [copied, setCopied] = useState(false);
  const aheadCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!couponCode) return;
    const handleOutside = (e: PointerEvent) => {
      if (aheadCardRef.current && !aheadCardRef.current.contains(e.target as Node)) {
        setCouponCode(null);
        setCopied(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [couponCode]);

  const handleRevealOnHover = () => {
    setCouponCode((prev) => prev ?? pickRandomAheadCoupon());
  };

  const handleHideOnLeave = () => {
    setCouponCode(null);
    setCopied(false);
  };

  const handleCopyOrReveal = async () => {
    const active = couponCode ?? pickRandomAheadCoupon();
    if (!couponCode) {
      setCouponCode(active);
    }
    reportUniqueCouponCopy(active, 'footer');
    try {
      await navigator.clipboard.writeText(active);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <footer className={`${className} border-t-2 border-[var(--accent)] bg-[#14120F] text-[#F5EFE4] px-4 sm:px-6 lg:px-8 py-7`}>
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: CalcMethods Brand */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <CalcMethodsLogo size="sm" />
            <span className="font-grotesk text-base font-bold tracking-tight text-white">
              CalcMethods
            </span>
            <span className="text-xs font-mono text-[#A8A090]">
              &middot; Computational Methods (ES-201)
            </span>
          </div>
          <p className="text-xs font-mono text-[#A8A090]">
            Units 1&ndash;4 &middot; Interactive Numerical Visualizer, IPU PYQs &amp; Timed Mock Exams
          </p>
        </div>

        {/* Center/Right: AheadOfficial Partner Strip + Tanmay Jain Profile Attribution */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* AheadOfficial Blue Course Partner Card */}
          <div
            ref={aheadCardRef}
            onMouseEnter={handleRevealOnHover}
            onMouseLeave={handleHideOnLeave}
            className="flex items-center gap-2.5 rounded-xl border border-[#26C6F9]/30 bg-[#0A1C4A]/70 px-3 py-2"
          >
            <a
              href={AHEAD_COURSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={showAheadBranding
                ? "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#0B2E96] to-[#1342C6] hover:brightness-110 text-white text-xs font-semibold border border-[#26C6F9]/35 transition-all shrink-0"
                : "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-semibold border border-[#7DD3FC]/25 transition-all shrink-0"}
              title="Computational Methods full video course"
            >
              {showAheadBranding ? (
                <>
                  <img
                    src="/brand/ahead-icon.svg"
                    alt="Ahead"
                    className="w-4 h-4 rounded-xs shrink-0"
                  />
                  <span>Ahead</span>
                </>
              ) : (
                <span>View course</span>
              )}
              <ExternalLink className="w-3 h-3 text-[#7DD3FC]" />
            </a>

            <div className="flex flex-col text-[11px] leading-tight min-w-[118px]">
              <span className="text-slate-300 font-medium">{showAheadBranding ? "Full IPU Courses" : "Course discount"}</span>
              <button
                type="button"
                onClick={handleCopyOrReveal}
                title={
                  couponCode
                    ? `Click to copy discount code ${couponCode}`
                    : 'Hover or click to reveal your discount code'
                }
                className="inline-flex items-center gap-1 font-mono font-bold text-[#7DD3FC] hover:text-white text-left mt-0.5 cursor-pointer"
              >
                {couponCode ? (
                  <>
                    <span>Code: {couponCode}</span>
                    {copied ? (
                      <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-80 shrink-0" />
                    )}
                  </>
                ) : (
                  <span className="underline decoration-dotted underline-offset-2">
                    Reveal Code
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Minimal creator attribution */}
          <a
            href="https://www.linkedin.com/in/tanmay-jain-dev/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Connect with Tanmay Jain on LinkedIn"
            className="group inline-flex items-center gap-2.5 border-l border-[#51483B] pl-3 sm:pl-4 py-1 text-left transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="w-[17px] h-[17px] text-[#A8A090] group-hover:text-[#FB923C] transition-colors shrink-0"
            >
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            <span className="flex flex-col leading-tight">
              <span className="text-xs font-semibold tracking-tight text-[#F5EFE4] group-hover:text-[#FB923C] transition-colors">
                Tanmay Jain
              </span>
              <span className="text-[10px] font-mono text-[#A8A090] mt-0.5">
                Developer
              </span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 ml-0.5 text-[#71685A] group-hover:text-[#FB923C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>
        </div>
      </div>
    </footer>
  );
}
