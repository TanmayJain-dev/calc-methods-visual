'use client';

import React, { useEffect, useState } from 'react';
import { X, Download, CheckCircle2, FileText, ExternalLink } from 'lucide-react';

export interface ActivePdfDocument {
  title: string;
  subtitle?: string;
  pdfUrl: string;
  answersUrl?: string;
  initialMode?: 'paper' | 'answers';
}

interface BorderlessPdfViewerProps {
  doc: ActivePdfDocument | null;
  onClose: () => void;
}

/**
 * Seamless, borderless Google-Drive-style floating PDF overlay:
 * renders inside the same tab over a deep darkened backdrop with zero window chrome,
 * floating top pill controls, and instant Paper <-> View Answers toggle.
 */
export function BorderlessPdfViewer({ doc, onClose }: BorderlessPdfViewerProps) {
  const [showingAnswers, setShowingAnswers] = useState(false);

  useEffect(() => {
    if (!doc) return;
    setShowingAnswers(doc.initialMode === 'answers' && Boolean(doc.answersUrl));

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [doc, onClose]);

  if (!doc) return null;

  const activeUrl = showingAnswers && doc.answersUrl ? doc.answersUrl : doc.pdfUrl;
  const activeLabel = showingAnswers ? 'Solved Answers' : doc.answersUrl ? 'Question Paper' : 'Notes';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Floating Top Pill Controls */}
      <div className="mb-3 max-w-[96vw] flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-full bg-[#0F172A]/95 border border-white/15 px-3.5 sm:px-4 py-1.5 shadow-2xl text-white">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium max-w-[210px] sm:max-w-[340px] truncate">
          <FileText className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="truncate">{doc.title}</span>
          <span className="hidden md:inline-block text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-200 shrink-0">
            {activeLabel}
          </span>
        </div>

        {doc.answersUrl && (
          <button
            type="button"
            onClick={() => setShowingAnswers((prev) => !prev)}
            className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 ${
              showingAnswers
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-orange-500 text-slate-950 hover:bg-orange-400'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {showingAnswers ? 'View Question Paper' : 'View Answers'}
          </button>
        )}

        <a
          href={activeUrl}
          download
          className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
          title="Download PDF"
          aria-label="Download PDF"
        >
          <Download className="w-3.5 h-3.5" />
        </a>

        <a
          href={activeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
          title="Open raw PDF in browser"
          aria-label="Open raw PDF"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
          aria-label="Close document preview"
          title="Close (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Borderless Floating Document Sheet */}
      <div
        className="w-full max-w-[920px] h-[calc(100vh-5.5rem)] rounded-lg overflow-hidden shadow-[0_25px_80px_-15px_rgba(0,0,0,0.9)] bg-white flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Pinch-to-Zoom Helper Bar (many phone browsers don't scroll multi-page iframes smoothly) */}
        <div className="sm:hidden px-3 py-2 bg-[#F8F6F0] border-b border-[#D2CCC0] flex items-center justify-between gap-2 text-[11px] text-[#14181F]">
          <span className="font-medium truncate">On mobile? Open full PDF for pinch-zoom.</span>
          <a
            href={activeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded-md bg-[#C2410C] text-white font-semibold shrink-0 inline-flex items-center gap-1"
          >
            Open PDF
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <iframe
          key={activeUrl}
          src={`${activeUrl}#toolbar=0&navpanes=0&view=FitH`}
          title={`${doc.title} (${activeLabel})`}
          className="w-full flex-1 border-0 block bg-white"
        />
      </div>
    </div>
  );
}
