'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type * as PdfJsTypes from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  ScrollText,
  X,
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

interface PinchTransform {
  tx: number;
  ty: number;
  scale: number;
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
      { rootMargin: '700px 0px' }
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
        const targetDpr = Math.min(Math.max(window.devicePixelRatio || 1, 2.25), 3.25);
        const cssW = Math.floor(targetWidth);
        const cssH = Math.floor(targetWidth / (baseViewport.width / baseViewport.height));
        const maxAreaScale = Math.sqrt(11_500_000 / Math.max(1, cssW * cssH));
        const effDpr = Math.max(1, Math.min(targetDpr, maxAreaScale));

        const viewport = page.getViewport({ scale: cssScale * effDpr });
        // Render into an offscreen buffer first so zooming never blanks the visible page mid-draw
        const buffer = document.createElement('canvas');
        buffer.width = Math.floor(viewport.width);
        buffer.height = Math.floor(viewport.height);
        const bufCtx = buffer.getContext('2d');
        if (!bufCtx || cancelled) return;

        renderTask = page.render({
          canvasContext: bufCtx,
          viewport,
        });
        await renderTask.promise;
        if (cancelled) return;

        const displayCanvas = canvasRef.current;
        if (!displayCanvas) return;
        displayCanvas.width = buffer.width;
        displayCanvas.height = buffer.height;
        const dCtx = displayCanvas.getContext('2d');
        if (dCtx) {
          dCtx.drawImage(buffer, 0, 0);
        }
        setRendered(true);
      } catch {
        // Cancelled cleanly on pinch/zoom/switch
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
      style={{ width: `${Math.floor(targetWidth)}px`, height: `${expectedHeight}px` }}
      className="relative mx-auto rounded-[4px] sm:rounded-md bg-white shadow-[0_14px_40px_rgba(0,0,0,0.5)] overflow-hidden"
    >
      {!rendered && (
        <div className="absolute inset-0 flex items-center justify-center bg-white text-stone-400 text-xs font-mono">
          Page {pageNumber}
        </div>
      )}
      <canvas ref={canvasRef} className="block w-full h-full bg-white" />
    </div>
  );
}

/**
 * Seamless fullscreen-ready PDF viewer:
 * - Slim single-line obsidian bar (green Answers, crisp ivory Paper button).
 * - Google-Drive-style focal-point pinch-to-zoom & double-tap zoom (keeps the exact
 *   formula under your fingers locked in place while PDF.js re-rasterizes cleanly).
 */
export function BorderlessPdfViewer({ doc, onClose }: BorderlessPdfViewerProps) {
  const [showingAnswers, setShowingAnswers] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<PdfJsTypes.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageRatio, setPageRatio] = useState(1 / 1.414);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [pinchTransform, setPinchTransform] = useState<PinchTransform | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined'
      ? Math.min(Math.max(260, window.innerWidth - (window.innerWidth < 640 ? 18 : 64)), 900)
      : 860
  );

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollRef = useRef<{ left: number; top: number } | null>(null);
  const zoomRef = useRef(1);
  zoomRef.current = zoom;
  const lastTapRef = useRef(0);

  useEffect(() => {
    if (!doc) return;
    setShowingAnswers(doc.initialMode === 'answers' && Boolean(doc.answersUrl));
    setZoom(1);
    setPinchTransform(null);
    pendingScrollRef.current = null;
    setCurrentPage(1);
    setIsFullscreen(Boolean(document.fullscreenElement));

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [doc, onClose]);

  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el || !doc) return;

    const measure = () => {
      const pad = window.innerWidth < 640 ? 10 : 28;
      const available = Math.max(260, el.clientWidth - pad);
      const next = Math.min(available, 900);
      setViewportWidth((prev) => (Math.abs(prev - next) >= 16 ? next : prev));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc]);

  // Apply focal-point scroll adjustment synchronously right as resized pages commit
  useLayoutEffect(() => {
    const el = scrollBoxRef.current;
    if (!el || !pendingScrollRef.current) return;
    const { left, top } = pendingScrollRef.current;
    pendingScrollRef.current = null;
    el.scrollLeft = Math.max(0, left);
    el.scrollTop = Math.max(0, top);
  }, [zoom]);

  const zoomAtFocalPoint = useCallback(
    (nextZoomRaw: number, clientX: number, clientY: number) => {
      const el = scrollBoxRef.current;
      if (!el) return;
      const oldZoom = zoomRef.current;
      const nextZoom = Math.min(3.0, Math.max(1.0, +nextZoomRaw.toFixed(2)));
      if (Math.abs(nextZoom - oldZoom) < 0.01) return;

      const rect = el.getBoundingClientRect();
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;
      const ratio = nextZoom / oldZoom;

      pendingScrollRef.current = {
        left: (el.scrollLeft + relX) * ratio - relX,
        top: (el.scrollTop + relY) * ratio - relY,
      };
      setZoom(nextZoom);
    },
    []
  );

  // Focal-locked 2-finger pinch + double-tap + trackpad Ctrl-pinch
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el || !doc) return;

    let pinching = false;
    let startDist = 0;
    let startZoom = 1;
    let contentX = 0;
    let contentY = 0;
    let lastRelX = 0;
    let lastRelY = 0;
    let liveFactor = 1;

    const getMidAndDist = (t1: Touch, t2: Touch) => {
      const rect = el.getBoundingClientRect();
      return {
        relX: (t1.clientX + t2.clientX) / 2 - rect.left,
        relY: (t1.clientY + t2.clientY) / 2 - rect.top,
        dist: Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY),
      };
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const { relX, relY, dist } = getMidAndDist(e.touches[0], e.touches[1]);
        pinching = true;
        startDist = Math.max(10, dist);
        startZoom = zoomRef.current;
        contentX = el.scrollLeft + relX;
        contentY = el.scrollTop + relY;
        lastRelX = relX;
        lastRelY = relY;
        liveFactor = 1;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (pinching && e.touches.length === 2) {
        e.preventDefault();
        const { relX, relY, dist } = getMidAndDist(e.touches[0], e.touches[1]);
        const clampedNext = Math.min(3.0, Math.max(1.0, startZoom * (dist / startDist)));
        const s = clampedNext / startZoom;
        liveFactor = s;
        lastRelX = relX;
        lastRelY = relY;

        setPinchTransform({
          tx: el.scrollLeft + relX - contentX * s,
          ty: el.scrollTop + relY - contentY * s,
          scale: s,
        });
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (pinching && e.touches.length < 2) {
        pinching = false;
        const committed = Math.min(3.0, Math.max(1.0, +(startZoom * liveFactor).toFixed(2)));
        const ratio = committed / startZoom;
        pendingScrollRef.current = {
          left: contentX * ratio - lastRelX,
          top: contentY * ratio - lastRelY,
        };
        setPinchTransform(null);
        setZoom(committed);
        return;
      }

      if (e.touches.length === 0 && e.changedTouches.length === 1) {
        const touch = e.changedTouches[0];
        const now = Date.now();
        if (now - lastTapRef.current < 270) {
          const targetZoom = zoomRef.current > 1.15 ? 1 : 1.85;
          zoomAtFocalPoint(targetZoom, touch.clientX, touch.clientY);
          lastTapRef.current = 0;
        } else {
          lastTapRef.current = now;
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        zoomAtFocalPoint(zoomRef.current * factor, e.clientX, e.clientY);
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
      el.removeEventListener('wheel', onWheel);
    };
  }, [doc, zoomAtFocalPoint]);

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
    setZoom(1);
    setPinchTransform(null);
    pendingScrollRef.current = null;
    if (scrollBoxRef.current) {
      scrollBoxRef.current.scrollLeft = 0;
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

  const toggleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };

  if (!doc) return null;

  const pageWidth = Math.round(viewportWidth * zoom);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0C0B0A]/94 backdrop-blur-md flex flex-col items-center p-1 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Slim Single-Line Warm Obsidian Floating Bar */}
      <div className="mb-1.5 sm:mb-2.5 w-full max-w-[900px] h-10 flex flex-nowrap items-center gap-1.5 sm:gap-2.5 rounded-full bg-[#1B1917]/92 border border-white/12 px-2.5 sm:px-3.5 shadow-[0_8px_30px_rgba(0,0,0,0.55)] text-stone-100 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <FileText className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="text-xs sm:text-[13px] font-medium truncate">
            {doc.title}
          </span>
        </div>

        {numPages > 0 && (
          <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full bg-white/8 text-stone-300 shrink-0">
            {currentPage}/{numPages}
          </span>
        )}

        {zoom > 1.04 && (
          <button
            type="button"
            onClick={() => {
              pendingScrollRef.current = { left: 0, top: (scrollBoxRef.current?.scrollTop || 0) / zoom };
              setZoom(1);
            }}
            className="text-[10.5px] font-mono font-semibold tabular-nums px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-200 hover:bg-amber-400/25 transition-colors shrink-0"
            title="Reset zoom to fit width"
          >
            {Math.round(zoom * 100)}% &times;
          </button>
        )}

        {doc.answersUrl && (
          <button
            type="button"
            onClick={() => setShowingAnswers((prev) => !prev)}
            className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all shrink-0 shadow-xs ${
              showingAnswers
                ? 'bg-[#F6F2E9] text-[#171512] hover:bg-white border border-stone-300'
                : 'bg-emerald-500 text-emerald-950 hover:bg-emerald-400'
            }`}
          >
            {showingAnswers ? (
              <>
                <ScrollText className="w-3.5 h-3.5 text-stone-700 shrink-0" />
                <span className="sm:hidden">Paper</span>
                <span className="hidden sm:inline">Question Paper</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Answers</span>
              </>
            )}
          </button>
        )}

        <a
          href={activeUrl}
          download
          className="p-1.5 rounded-full hover:bg-white/10 text-stone-300 hover:text-white transition-colors shrink-0"
          title="Download PDF"
          aria-label="Download PDF"
        >
          <Download className="w-3.5 h-3.5" />
        </a>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-1.5 rounded-full hover:bg-white/10 text-stone-300 hover:text-white transition-colors shrink-0"
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-white/15 text-stone-300 hover:text-white transition-colors shrink-0"
          aria-label="Close document preview"
          title="Close (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Multi-Page Vector Canvas Area */}
      <div
        ref={scrollBoxRef}
        style={{ touchAction: 'pan-x pan-y' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="w-full max-w-[920px] flex-1 overflow-y-scroll overflow-x-auto rounded-md px-0.5 sm:px-2 pb-6"
      >
        {loading && (
          <div className="mx-auto mt-16 max-w-xs rounded-2xl bg-[#1B1917]/95 border border-white/12 px-5 py-6 text-center text-stone-100 space-y-2.5 shadow-2xl">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-400 mx-auto" />
            <div className="text-sm font-semibold">Opening {activeLabel}...</div>
          </div>
        )}

        {errorMsg && !loading && (
          <div className="mx-auto mt-16 max-w-sm rounded-2xl bg-[#1B1917]/95 border border-rose-500/35 p-5 text-center text-stone-100 space-y-3 shadow-2xl">
            <p className="text-sm font-semibold text-rose-300">Could not render preview inline</p>
            <p className="text-xs text-stone-300">{errorMsg}</p>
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
                download
                className="px-3 py-1.5 rounded-lg bg-emerald-500 text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </a>
            </div>
          </div>
        )}

        {pdfDoc && numPages > 0 && !errorMsg && (
          <div
            style={
              pinchTransform
                ? {
                    transform: `translate3d(${pinchTransform.tx}px, ${pinchTransform.ty}px, 0) scale(${pinchTransform.scale})`,
                    transformOrigin: '0 0',
                  }
                : undefined
            }
            className="min-w-full w-fit mx-auto space-y-3 sm:space-y-4 py-0.5"
          >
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
