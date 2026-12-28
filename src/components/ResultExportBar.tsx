"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Share2,
  Table2,
  X,
} from "lucide-react";
import {
  trackCopyExport,
  trackDownloadResultCard,
  type CopyExportFormat,
} from "@/lib/analytics";
import {
  buildResultCardData,
  buildResultCardFilename,
  formatCitationText,
  formatMarkdownTable,
  type ExportContext,
} from "@/lib/exportFormatters";
import {
  renderResultCardBlob,
  renderResultCardCanvas,
} from "@/lib/renderResultCard";

interface ResultExportBarProps {
  context: ExportContext;
  onNotify?: (message: string) => void;
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ResultExportBar({ context, onNotify }: ResultExportBarProps) {
  const [copiedType, setCopiedType] = useState<CopyExportFormat | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);

  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.canShare === "function" &&
      typeof File !== "undefined"
    ) {
      try {
        const probe = new File([new Uint8Array([0])], "probe.png", {
          type: "image/png",
        });
        setCanShareFiles(navigator.canShare({ files: [probe] }));
      } catch {
        setCanShareFiles(false);
      }
    }
  }, []);

  if (context.items.length === 0) return null;

  const notify = (msg: string) => {
    if (onNotify) onNotify(msg);
  };

  const handleCopy = async (format: CopyExportFormat) => {
    const text =
      format === "markdown"
        ? formatMarkdownTable(context)
        : formatCitationText(context);
    const ok = await copyTextWithFallback(text);
    if (ok) {
      setCopiedType(format);
      trackCopyExport(context.category, format);
      notify(
        format === "markdown"
          ? "Markdown表をクリップボードにコピーしました"
          : "引用テキストをクリップボードにコピーしました"
      );
      window.setTimeout(() => {
        setCopiedType((curr) => (curr === format ? null : curr));
      }, 2200);
    } else {
      notify("コピーに失敗しました。ブラウザ設定をご確認ください");
    }
  };

  const handleOpenPreview = () => {
    setIsGenerating(true);
    try {
      const cardData = buildResultCardData(context);
      const canvas = renderResultCardCanvas(cardData);
      setPreviewDataUrl(canvas.toDataURL("image/png"));
      setPreviewOpen(true);
    } catch {
      notify("結果カード画像の生成に失敗しました");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPng = async () => {
    setIsGenerating(true);
    try {
      const cardData = buildResultCardData(context);
      const blob = await renderResultCardBlob(cardData);
      const filename = buildResultCardFilename(context.category);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      trackDownloadResultCard(context.category);
      notify(`${filename} を保存しました`);
    } catch {
      notify("PNG画像の保存に失敗しました");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSharePng = async () => {
    if (!canShareFiles) return;
    setIsGenerating(true);
    try {
      const cardData = buildResultCardData(context);
      const blob = await renderResultCardBlob(cardData);
      const filename = buildResultCardFilename(context.category);
      const file = new File([blob], filename, { type: "image/png" });
      await navigator.share({
        title: `${context.categoryLabel} TCO比較結果`,
        text: formatCitationText(context),
        files: [file],
      });
      trackDownloadResultCard(context.category);
    } catch {
      // User cancelled share dialog
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <div
        aria-label="比較結果のコピー・画像保存"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => handleCopy("markdown")}
          className="inline-flex items-center gap-1 rounded-full border border-line-subtle bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary transition hover:border-line-strong hover:bg-surface-elevated hover:text-ink-primary"
        >
          {copiedType === "markdown" ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-tone-pos-text" />
              <span className="text-tone-pos-text">コピーしました</span>
            </>
          ) : (
            <>
              <Table2 className="h-3.5 w-3.5 shrink-0 text-accent-text" />
              <span>Markdown表をコピー</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleCopy("citation")}
          className="inline-flex items-center gap-1 rounded-full border border-line-subtle bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary transition hover:border-line-strong hover:bg-surface-elevated hover:text-ink-primary"
        >
          {copiedType === "citation" ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-tone-pos-text" />
              <span className="text-tone-pos-text">コピーしました</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0 text-accent-text" />
              <span>引用テキストをコピー</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleOpenPreview}
          className="inline-flex items-center gap-1 rounded-full border border-accent-border/40 bg-accent-soft/70 px-2.5 py-1.5 text-[11px] font-bold text-accent-text transition hover:bg-accent-soft disabled:opacity-60"
        >
          <ImageIcon className="h-3.5 w-3.5 shrink-0" />
          <span>結果カードを画像で保存</span>
        </button>
      </div>

      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-card-modal-title"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line-subtle bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3">
              <div>
                <h3
                  id="export-card-modal-title"
                  className="text-sm font-bold text-ink-primary sm:text-base"
                >
                  結果カード画像（1200×630 PNG）
                </h3>
                <p className="text-[11px] text-ink-muted">
                  X・LINE・ブログ貼付にちょうどいい横長サイズです
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="プレビューを閉じる"
                className="rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-elevated hover:text-ink-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-3 sm:p-4">
              {previewDataUrl ? (
                <img
                  src={previewDataUrl}
                  alt={`${context.categoryLabel}の比較結果カードプレビュー`}
                  className="h-auto w-full rounded-xl border border-line-subtle"
                />
              ) : (
                <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-line-strong text-xs text-ink-muted">
                  画像を生成中...
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                {canShareFiles && (
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={handleSharePng}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface-elevated px-3.5 py-2 text-xs font-bold text-ink-primary transition hover:bg-surface-hover"
                  >
                    <Share2 className="h-4 w-4 text-accent-text" />
                    <span>画像を共有</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleDownloadPng}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-accent-hover disabled:opacity-60 sm:text-sm"
                >
                  <Download className="h-4 w-4" />
                  <span>PNGをダウンロード</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
