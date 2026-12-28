import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Loader2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { StoredPdfRecord } from '../data/models';
import { usePaprivo } from '../context/PaprivoContext';
import { PaprivoTopBar } from '../components/CommonComponents';
import {
  downloadBytes,
  getPdfPageCount,
  renderPdfPageToDataUrl,
} from '../domain/pdfOperations';
import {
  PDF_ACCEPT,
  getInvalidFileMessage,
  isValidPdfFile,
} from '../data/fileValidation';
import {
  getReadingPosition,
  saveReadingPosition,
} from '../data/preferences';

export const PdfViewerScreen: React.FC = () => {
  const { params, prefs, goBack, openStoredPdf, showStatus, vibrate } =
    usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [record, setRecord] = useState<StoredPdfRecord | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pageImages, setPageImages] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [scale, setScale] = useState(prefs.default_zoom);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load file if opened from Recent Files
  useEffect(() => {
    let active = true;
    if (!params.fileId) return;
    (async () => {
      setIsLoading(true);
      const found = await openStoredPdf(params.fileId!);
      if (!active) return;
      if (found) {
        const count = await getPdfPageCount(found.bytes);
        if (!active) return;
        const startPage = prefs.remember_position
          ? Math.min(Math.max(0, getReadingPosition(found.name)), Math.max(0, count - 1))
          : 0;
        setRecord(found);
        setTotalPages(count);
        setCurrentPageIndex(startPage);
        setPageImages({});
        setErrorMessage(null);
      } else {
        setErrorMessage('Could not open the selected document');
      }
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [params.fileId, openStoredPdf, prefs.remember_position]);

  // Render pages (single page mode or continuous scroll mode)
  useEffect(() => {
    if (!record || totalPages <= 0) return;
    let active = true;

    const loadPages = async () => {
      setIsLoading(true);
      try {
        if (prefs.continuous_scroll) {
          const cap = Math.min(totalPages, 20);
          for (let i = 0; i < cap; i++) {
            if (!active) return;
            if (pageImages[i]) continue;
            const rendered = await renderPdfPageToDataUrl(
              record.bytes,
              i,
              Math.min(2.2, Math.max(1.2, prefs.default_zoom * 1.4))
            );
            if (!active) return;
            setPageImages((prev) => ({ ...prev, [i]: rendered.dataUrl }));
          }
        } else {
          if (!pageImages[currentPageIndex]) {
            const rendered = await renderPdfPageToDataUrl(
              record.bytes,
              currentPageIndex,
              Math.min(2.5, Math.max(1.4, prefs.default_zoom * 1.5))
            );
            if (!active) return;
            setPageImages((prev) => ({
              ...prev,
              [currentPageIndex]: rendered.dataUrl,
            }));
          }
        }
      } catch (err) {
        if (active) {
          setErrorMessage(
            err instanceof Error ? err.message : 'Unable to render PDF page'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadPages();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record, totalPages, currentPageIndex, prefs.continuous_scroll]);

  // Persist reading position
  useEffect(() => {
    if (record && prefs.remember_position) {
      saveReadingPosition(record.name, currentPageIndex);
    }
  }, [record, currentPageIndex, prefs.remember_position]);

  const handleFilePick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!isValidPdfFile(file)) {
      const msg = getInvalidFileMessage('pdf');
      setErrorMessage(msg);
      showStatus(msg);
      event.target.value = '';
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const bytes = await file.arrayBuffer();
      const count = await getPdfPageCount(bytes);
      const loaded: StoredPdfRecord = {
        id: `local_${Date.now()}`,
        name: file.name,
        size: bytes.byteLength,
        pageCount: count,
        modifiedAt: Date.now(),
        bytes,
      };
      const startPage = prefs.remember_position
        ? Math.min(Math.max(0, getReadingPosition(loaded.name)), Math.max(0, count - 1))
        : 0;
      setRecord(loaded);
      setTotalPages(count);
      setCurrentPageIndex(startPage);
      setPageImages({});
      setScale(prefs.default_zoom);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to open PDF file'
      );
    } finally {
      setIsLoading(false);
      event.target.value = '';
    }
  };

  const titleText =
    record && prefs.show_page_numbers && totalPages > 0
      ? `Page ${currentPageIndex + 1} of ${totalPages}`
      : record
        ? record.name
        : 'PDF Viewer';

  return (
    <div className="paprivo-screen-enter flex min-h-[100dvh] flex-col bg-[var(--paprivo-bg)]">
      <input
        ref={fileInputRef}
        type="file"
        accept={PDF_ACCEPT}
        onChange={handleFilePick}
        className="hidden"
      />

      <PaprivoTopBar
        title={titleText}
        onBackClick={goBack}
        actions={
          record ? (
            <>
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => {
                  vibrate();
                  setScale((s) => Math.max(0.5, Number((s - 0.2).toFixed(1))));
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--paprivo-primary)] hover:bg-[var(--paprivo-icon-container)]"
              >
                <ZoomOut className="h-[18px] w-[18px]" />
              </button>
              <span className="hidden min-w-[44px] text-center text-[12px] text-[var(--paprivo-secondary)] tabular-nums sm:inline">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => {
                  vibrate();
                  setScale((s) => Math.min(3.0, Number((s + 0.2).toFixed(1))));
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--paprivo-primary)] hover:bg-[var(--paprivo-icon-container)]"
              >
                <ZoomIn className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                aria-label="Download PDF"
                onClick={() => {
                  downloadBytes(record.bytes, record.name);
                  showStatus(`Saved ${record.name}`);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[var(--paprivo-primary)] hover:bg-[var(--paprivo-icon-container)]"
              >
                <Download className="h-[18px] w-[18px]" />
              </button>
            </>
          ) : null
        }
      />

      <main className="flex flex-1 flex-col items-center justify-center overflow-x-auto px-4 py-6 pb-28">
        {!record ? (
          <div className="w-full max-w-lg">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-xl border border-[var(--paprivo-border)] p-12 transition-colors hover:bg-[var(--paprivo-surface)]"
            >
              <Eye className="h-12 w-12 text-[var(--paprivo-secondary)]" />
              <span className="mt-4 text-[16px] font-semibold text-[var(--paprivo-primary)]">
                Open PDF Document
              </span>
              <span className="mt-1 text-[13px] text-[var(--paprivo-secondary)]">
                Tap to select and read
              </span>
            </button>
            {errorMessage ? (
              <p className="mt-3 text-center text-[13px] text-red-500">
                {errorMessage}
              </p>
            ) : null}
          </div>
        ) : prefs.continuous_scroll ? (
          <div className="flex w-full max-w-4xl flex-col items-center gap-4">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const src = pageImages[idx];
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setCurrentPageIndex(idx)}
                  className="flex flex-col items-center"
                  style={{ width: `${Math.min(100, scale * 100)}%` }}
                >
                  {src ? (
                    <img
                      src={src}
                      alt={`PDF Page ${idx + 1}`}
                      className="w-full rounded border border-[var(--paprivo-border)] bg-white shadow-sm"
                    />
                  ) : (
                    <div className="flex h-72 w-full items-center justify-center rounded border border-[var(--paprivo-border)] bg-[var(--paprivo-surface)]">
                      <Loader2 className="h-6 w-6 animate-spin text-[var(--paprivo-secondary)]" />
                    </div>
                  )}
                  {prefs.show_page_numbers ? (
                    <span className="mt-1.5 text-[12px] text-[var(--paprivo-secondary)] tabular-nums">
                      {idx + 1} / {totalPages}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : isLoading && !pageImages[currentPageIndex] ? (
          <Loader2 className="h-8 w-8 animate-spin text-[var(--paprivo-primary)]" />
        ) : pageImages[currentPageIndex] ? (
          <div
            className="flex flex-col items-center transition-transform duration-150"
            style={{ width: `${Math.min(100, scale * 88)}%`, maxWidth: '1000px' }}
          >
            <img
              src={pageImages[currentPageIndex]}
              alt={`PDF Page ${currentPageIndex + 1}`}
              className="w-full rounded border border-[var(--paprivo-border)] bg-white shadow-sm"
            />
          </div>
        ) : errorMessage ? (
          <p className="text-[13px] text-red-500">{errorMessage}</p>
        ) : null}
      </main>

      {record && totalPages > 1 && !prefs.continuous_scroll ? (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-[var(--paprivo-border)] bg-[var(--paprivo-bg)]/90 px-4 pt-2.5 pb-[calc(10px+var(--safe-bottom))] backdrop-blur-lg md:sticky md:bottom-0">
          <div className="mx-auto flex max-w-3xl items-center justify-between">
            <button
              type="button"
              disabled={currentPageIndex === 0}
              onClick={() => {
                vibrate();
                setCurrentPageIndex((p) => Math.max(0, p - 1));
              }}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--paprivo-primary)] disabled:text-[var(--paprivo-secondary)] disabled:opacity-40"
              aria-label="Previous Page"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <span className="text-[14px] font-medium text-[var(--paprivo-primary)] tabular-nums">
              {currentPageIndex + 1} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPageIndex >= totalPages - 1}
              onClick={() => {
                vibrate();
                setCurrentPageIndex((p) => Math.min(totalPages - 1, p + 1));
              }}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-[var(--paprivo-primary)] disabled:text-[var(--paprivo-secondary)] disabled:opacity-40"
              aria-label="Next Page"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
