'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type * as PdfJsTypes from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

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

interface PdfPageCanvasProps {
  pdfDoc: PdfJsTypes.PDFDocumentProxy;
  pageNumber: number;
  targetWidth: number;
  aspectRatio: number;
  onVisible: (pageNum: number) => void;
}

function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  targetWidth,
  aspectRatio,
  onVisible,
}: PdfPageCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inView, setInView] = useState(pageNumber <= 2);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const nearObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
          }
        }
      },
      { rootMargin: '650px 0px' }
    );

    const activeObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
            onVisible(pageNumber);
          }
        }
      },
      { threshold: [0.35, 0.65] }
    );

    nearObserver.observe(el);
    activeObserver.observe(el);
    return () => {
      nearObserver.disconnect();
      activeObserver.disconnect();
    };
  }, [onVisible, pageNumber]);

  useEffect(() => {
    if (!inView || targetWidth <= 0) return;
    let cancelled = false;
    let renderTask: PdfJsTypes.RenderTask | null = null;

    async function drawPage() {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const cssScale = targetWidth / baseViewport.width;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: cssScale * dpr });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(targetWidth)}px`;
        canvas.style.height = `${Math.floor(targetWidth / (baseViewport.width / baseViewport.height))}px`;

        renderTask = page.render({
          canvasContext: ctx,
          viewport,
        });
        await renderTask.promise;
        if (!cancelled) setRendered(true);
      } catch {
        // Cancelled on resize/zoom/switch
      }
    }

    drawPage();
    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [inView, pageNumber, pdfDoc, targetWidth]);

  const expectedHeight = Math.max(200, Math.round(targetWidth / aspectRatio));

  return (
    <div
      ref={hostRef}
      data-page={pageNumber}
      data-rendered={rendered ? 'true' : 'false'}
      style={{ width: `${Math.floor(targetWidth)}px`, minHeight: `${expectedHeight}px` }}
      className="relative mx-auto rounded-md bg-white shadow-[0_12px_36px_rgba(0,0,0,0.45)] overflow-hidden"
    >
      {!rendered && (
        <div className="absolute inset-0 flex items-center justify-center bg-white text-slate-400 text-xs font-mono">
          Page {pageNumber}
        </div>
      )}
      <canvas ref={canvasRef} className="block bg-white" />
    </div>
  );
}

/**
 * Seamless borderless Google-Drive-style inline PDF viewer:
 * Uses PDF.js canvas rendering so every page opens reliably on Android Chrome, iOS Safari,
 * WhatsApp/Instagram in-app browsers, and desktop without native plugin fallbacks.
 */
export function BorderlessPdfViewer({ doc, onClose }: BorderlessPdfViewerProps) {
  const [showingAnswers, setShowingAnswers] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<PdfJsTypes.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageRatio, setPageRatio] = useState(1 / 1.414);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined'
      ? Math.min(Math.max(260, window.innerWidth - (window.innerWidth < 640 ? 32 : 80)), 880)
      : 840
  );

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!doc) return;
    setShowingAnswers(doc.initialMode === 'answers' && Boolean(doc.answersUrl));
    setZoom(1);
    setCurrentPage(1);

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

  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el || !doc) return;

    const measure = () => {
      const pad = window.innerWidth < 640 ? 16 : 32;
      const available = Math.max(260, el.clientWidth - pad);
      const next = Math.min(available, 880);
      setViewportWidth((prev) => (Math.abs(prev - next) >= 16 ? next : prev));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc]);

  const activeUrl =
    doc && showingAnswers && doc.answersUrl ? doc.answersUrl : doc?.pdfUrl || '';
  const activeLabel = showingAnswers
    ? 'Solved Answers'
    : doc?.answersUrl
    ? 'Question Paper'
    : 'Notes';

  useEffect(() => {
    if (!doc || !activeUrl) return;
    let destroyed = false;
    let loadedTask: PdfJsTypes.PDFDocumentLoadingTask | null = null;
    let activeProxy: PdfJsTypes.PDFDocumentProxy | null = null;

    setLoading(true);
    setErrorMsg(null);
    setPdfDoc(null);
    setNumPages(0);
    setCurrentPage(1);
    if (scrollBoxRef.current) {
      scrollBoxRef.current.scrollTop = 0;
    }

    async function loadPdf() {
      try {
        const modUrl = '/pdfjs/pdf.min.mjs';
        const pdfjs = (await import(
          /* webpackIgnore: true */ modUrl
        )) as typeof PdfJsTypes;
        if (destroyed) return;

        pdfjs.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
        loadedTask = pdfjs.getDocument({
          url: activeUrl,
          cMapPacked: true,
        });

        const proxy = await loadedTask.promise;
        if (destroyed) {
          proxy.destroy();
          return;
        }
        activeProxy = proxy;

        const firstPage = await proxy.getPage(1);
        if (destroyed) return;
        const vp = firstPage.getViewport({ scale: 1 });
        setPageRatio(vp.width / vp.height);
        setNumPages(proxy.numPages);
        setPdfDoc(proxy);
        setLoading(false);
      } catch (err) {
        if (!destroyed) {
          setLoading(false);
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load this PDF inline.'
          );
        }
      }
    }

    loadPdf();

    return () => {
      destroyed = true;
      loadedTask?.destroy();
      activeProxy?.destroy();
    };
  }, [activeUrl, doc, reloadNonce]);

  const handlePageVisible = useCallback((p: number) => {
    setCurrentPage(p);
  }, []);

  if (!doc) return null;

  const pageWidth = Math.round(viewportWidth * zoom);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm flex flex-col items-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Floating Borderless Top Pill Bar */}
      <div className="mb-2.5 sm:mb-3 max-w-[97vw] flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl sm:rounded-full bg-[#0F172A]/95 border border-white/15 px-3 sm:px-4 py-1.5 shadow-2xl text-white shrink-0">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium max-w-[160px] sm:max-w-[300px] truncate">
          <FileText className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="truncate">{doc.title}</span>
          <span className="hidden md:inline-block text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-200 shrink-0">
            {activeLabel}
          </span>
        </div>

        {numPages > 0 && (
          <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full bg-white/10 text-slate-200 shrink-0">
            {currentPage}/{numPages}
          </span>
        )}

        {/* Compact Zoom Controls */}
        <div className="flex items-center gap-0.5 rounded-full bg-white/10 px-1 py-0.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
            disabled={zoom <= 0.75}
            className="p-1 rounded-full hover:bg-white/15 disabled:opacity-35 transition-colors"
            title="Zoom out"
            aria-label="Zoom out PDF"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-1.5 text-[11px] font-mono tabular-nums text-slate-200 hover:text-white"
            title="Fit width"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}
            disabled={zoom >= 2}
            className="p-1 rounded-full hover:bg-white/15 disabled:opacity-35 transition-colors"
            title="Zoom in"
            aria-label="Zoom in PDF"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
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
            {showingAnswers ? 'Question Paper' : 'View Answers'}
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
          title="Open raw PDF"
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

      {/* Borderless Multi-Page Canvas Scroll Area */}
      <div
        ref={scrollBoxRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="w-full max-w-[940px] flex-1 overflow-y-scroll overflow-x-auto rounded-lg px-1 sm:px-2 pb-8"
      >
        {loading && (
          <div className="mx-auto mt-16 max-w-xs rounded-2xl bg-[#0F172A]/90 border border-white/15 px-5 py-6 text-center text-white space-y-2.5 shadow-2xl">
            <Loader2 className="w-6 h-6 animate-spin text-orange-400 mx-auto" />
            <div className="text-sm font-semibold">Rendering PDF pages...</div>
            <div className="text-xs text-slate-400 font-mono truncate">{activeLabel}</div>
          </div>
        )}

        {errorMsg && !loading && (
          <div className="mx-auto mt-16 max-w-sm rounded-2xl bg-[#0F172A]/95 border border-rose-500/35 p-5 text-center text-white space-y-3 shadow-2xl">
            <p className="text-sm font-semibold text-rose-300">Could not render preview inline</p>
            <p className="text-xs text-slate-300">{errorMsg}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
              <a
                href={activeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-orange-500 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Open PDF
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {pdfDoc && numPages > 0 && !errorMsg && (
          <div className="space-y-4 sm:space-y-5 py-1">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
              <PdfPageCanvas
                key={`${activeUrl}-${pageNum}`}
                pdfDoc={pdfDoc}
                pageNumber={pageNum}
                targetWidth={pageWidth}
                aspectRatio={pageRatio}
                onVisible={handlePageVisible}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
