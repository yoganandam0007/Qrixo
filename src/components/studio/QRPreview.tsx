import React, { useEffect, useRef, useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import type {
  DrawType,
  DotType,
  CornerSquareType,
  CornerDotType,
  ErrorCorrectionLevel,
} from 'qr-code-styling';
import type { QRStyleConfig } from '../../types/qr';
import { Download, Copy, Check, AlertTriangle, Sparkles, Printer, Share2 } from 'lucide-react';
import { evaluateScanability } from '../../utils/scanability';
import type { ScanabilityReport } from '../../utils/scanability';
import { ShareModal } from './ShareModal';

interface QRPreviewProps {
  payload: string;
  style: QRStyleConfig;
  title?: string;
  caption?: string;
  onOpenExportModal: () => void;
  onOpenPrintModal: () => void;
  onOpenShareModal?: () => void;
}

export const QRPreview: React.FC<QRPreviewProps> = ({
  payload,
  style,
  title,
  caption,
  onOpenExportModal,
  onOpenPrintModal,
  onOpenShareModal,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<QRCodeStyling | null>(null);
  const [copiedData, setCopiedData] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [report, setReport] = useState<ScanabilityReport | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);

  // Initialize and update QRCodeStyling
  useEffect(() => {
    try {
      setRenderError(null);
      const effectiveData = payload.trim() || 'https://qrixo.app';

      const options = {
        width: 280,
        height: 280,
        type: 'canvas' as DrawType,
        data: effectiveData,
        image: style.logoUrl || undefined,
        margin: Math.max(8, style.margin),
        qrOptions: {
          errorCorrectionLevel: style.errorCorrectionLevel as ErrorCorrectionLevel,
        },
        imageOptions: {
          hideBackgroundDots: true,
          imageSize: style.logoSize,
          margin: style.logoMargin,
          crossOrigin: 'anonymous',
        },
        dotsOptions: {
          type: style.dotType as DotType,
          color: style.foregroundColor,
        },
        cornersSquareOptions: {
          type: style.cornerSquareType as CornerSquareType,
          color: style.cornerSquareColor || style.foregroundColor,
        },
        cornersDotOptions: {
          type: style.cornerDotType as CornerDotType,
          color: style.cornerDotColor || style.foregroundColor,
        },
        backgroundOptions: {
          color: style.transparentBackground ? 'transparent' : style.backgroundColor,
        },
      };

      if (!qrCodeRef.current) {
        qrCodeRef.current = new QRCodeStyling(options);
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
          qrCodeRef.current.append(containerRef.current);
        }
      } else {
        qrCodeRef.current.update(options);
        if (containerRef.current && containerRef.current.children.length === 0) {
          qrCodeRef.current.append(containerRef.current);
        }
      }

      // Compute scanability audit
      const evalResult = evaluateScanability(effectiveData, style);
      setReport(evalResult);
    } catch (err: any) {
      console.error('[QRPreview] Render error:', err);
      setRenderError(err?.message || 'Failed to generate QR preview');
    }
  }, [payload, style]);

  // Copy encoded content string
  const handleCopyContent = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedData(true);
      setTimeout(() => setCopiedData(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Copy rendered image blob to clipboard
  const handleCopyImage = async () => {
    if (!qrCodeRef.current) return;
    try {
      const raw = await qrCodeRef.current.getRawData('png');
      if (raw && window.ClipboardItem) {
        const item = new ClipboardItem({ 'image/png': raw });
        await navigator.clipboard.write([item]);
        setCopiedImage(true);
        setTimeout(() => setCopiedImage(false), 2000);
      }
    } catch (err) {
      console.error('Direct clipboard image copy not supported on this browser:', err);
      onOpenExportModal();
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+':
      case 'A':
        return 'text-google-success bg-google-success-light border-green-200 dark:bg-green-950/40 dark:border-green-800';
      case 'B':
        return 'text-blue-700 bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300';
      case 'C':
        return 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300';
      default:
        return 'text-google-error bg-google-error-light border-red-200 dark:bg-red-950/40 dark:border-red-800';
    }
  };

  const frameStyle = style.frameStyle || 'none';
  const frameText = (style.frameText !== undefined ? style.frameText : 'SCAN ME').trim() || 'SCAN ME';
  const frameColor = style.frameColor || style.foregroundColor || '#1A73E8';
  const frameTextColor = style.frameTextColor || '#FFFFFF';

  return (
    <div className="flex flex-col gap-5">
      {/* Card Preview Container */}
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm flex flex-col items-center">
        {/* Print / Frame Header */}
        {title && (
          <div className="w-full text-center pb-3 mb-2 border-b border-google-border/40 dark:border-google-dark-border/40">
            <h3 className="font-semibold text-lg text-google-text dark:text-google-dark-text tracking-tight">
              {title}
            </h3>
          </div>
        )}

        {/* Canvas Display */}
        <div className="relative group w-full flex items-center justify-center min-h-[340px] py-2">
          {style.transparentBackground && (
            <div
              className="absolute inset-4 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 pointer-events-none opacity-40"
              style={{
                backgroundImage:
                  'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            />
          )}

          {renderError ? (
            <div className="flex flex-col items-center justify-center text-center p-6 text-google-error">
              <AlertTriangle className="w-10 h-10 mb-2" />
              <p className="font-medium text-sm">Rendering Error</p>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">{renderError}</p>
            </div>
          ) : (
            <div
              className={`relative flex flex-col items-center transition-all duration-150 ${
                frameStyle === 'bottom-banner' || frameStyle === 'top-banner'
                  ? 'rounded-2xl border-4 shadow-md overflow-hidden max-w-[320px] w-full'
                  : frameStyle === 'pill-badge'
                  ? 'gap-3 max-w-[320px] w-full'
                  : frameStyle === 'polaroid'
                  ? 'rounded-2xl p-4 pb-5 shadow-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-google-dark-elevated max-w-[320px] w-full'
                  : frameStyle === 'outline-tag'
                  ? 'rounded-2xl border-4 pt-6 pb-4 px-4 max-w-[320px] w-full'
                  : 'p-2 max-w-[300px] w-full'
              }`}
              style={
                frameStyle === 'bottom-banner' || frameStyle === 'top-banner' || frameStyle === 'outline-tag'
                  ? {
                      borderColor: frameColor,
                      backgroundColor: style.transparentBackground ? 'transparent' : (style.backgroundColor || '#FFFFFF'),
                    }
                  : undefined
              }
            >
              {/* Top Banner Header */}
              {frameStyle === 'top-banner' && (
                <div
                  className="w-full py-2.5 px-4 text-center font-extrabold text-xs uppercase tracking-widest flex items-center justify-center shadow-inner"
                  style={{ backgroundColor: frameColor, color: frameTextColor }}
                >
                  <span>{frameText}</span>
                </div>
              )}

              {/* Outline Tag Badge */}
              {frameStyle === 'outline-tag' && (
                <div
                  className="absolute -top-3.5 px-4 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-widest shadow-sm"
                  style={{ backgroundColor: frameColor, color: frameTextColor }}
                >
                  <span>{frameText}</span>
                </div>
              )}

              {/* QR Inner Canvas Box */}
              <div
                className={`w-full flex items-center justify-center ${
                  frameStyle === 'pill-badge'
                    ? 'p-4 sm:p-5 rounded-2xl border-4 shadow-sm'
                    : frameStyle === 'polaroid'
                    ? 'p-3 bg-gray-50/50 dark:bg-black/20 rounded-xl'
                    : frameStyle === 'bottom-banner' || frameStyle === 'top-banner'
                    ? 'p-4 sm:p-5'
                    : 'p-2'
                }`}
                style={
                  frameStyle === 'pill-badge'
                    ? {
                        borderColor: frameColor,
                        backgroundColor: style.transparentBackground ? 'transparent' : (style.backgroundColor || '#FFFFFF'),
                      }
                    : undefined
                }
              >
                {/* The canvas node NEVER unmounts or changes location in the tree */}
                <div
                  ref={containerRef}
                  className="w-full flex items-center justify-center [&_canvas]:max-w-full [&_canvas]:h-auto [&_canvas]:aspect-square [&_canvas]:object-contain [&_canvas]:block [&_svg]:max-w-full [&_svg]:h-auto [&_svg]:aspect-square [&_svg]:block"
                />
              </div>

              {/* Bottom Banner */}
              {frameStyle === 'bottom-banner' && (
                <div
                  className="w-full py-2.5 px-4 text-center font-extrabold text-xs uppercase tracking-widest flex items-center justify-center shadow-inner"
                  style={{ backgroundColor: frameColor, color: frameTextColor }}
                >
                  <span>{frameText}</span>
                </div>
              )}

              {/* Pill Badge Button */}
              {frameStyle === 'pill-badge' && (
                <div
                  className="px-6 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider shadow-md flex items-center justify-center"
                  style={{ backgroundColor: frameColor, color: frameTextColor }}
                >
                  <span>{frameText}</span>
                </div>
              )}

              {/* Polaroid Caption */}
              {frameStyle === 'polaroid' && (
                <div
                  className="mt-3.5 text-center font-extrabold text-xs tracking-wider uppercase"
                  style={{ color: frameColor }}
                >
                  <span>{frameText}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Print / Frame Caption */}
        {caption && (
          <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-3 text-center max-w-xs font-medium">
            {caption}
          </p>
        )}

        {/* Quick Canvas Toolbar */}
        <div className="w-full mt-5 pt-4 border-t border-google-border dark:border-google-dark-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopyContent}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors"
              title="Copy encoded raw payload"
            >
              {copiedData ? <Check className="w-3.5 h-3.5 text-google-success" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedData ? 'Copied Content' : 'Copy Content'}</span>
            </button>

            <button
              onClick={handleCopyImage}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors"
              title="Copy QR image to clipboard"
            >
              {copiedImage ? <Check className="w-3.5 h-3.5 text-google-success" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedImage ? 'Copied Image' : 'Copy Image'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (onOpenShareModal) {
                  onOpenShareModal();
                } else {
                  setIsShareOpen(true);
                }
              }}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors"
              title="Share QR code"
            >
              <Share2 className="w-3.5 h-3.5 text-google-blue" />
              <span>Share</span>
            </button>

            <button
              onClick={onOpenPrintModal}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors"
              title="Print layout with title and frame"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Preview</span>
            </button>

            <button
              onClick={onOpenExportModal}
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-google-blue hover:bg-google-blue-hover text-white font-medium shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Scanability Audit Card */}
      {report && (
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-google-border dark:border-google-dark-border">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-google-blue" />
              <h4 className="font-semibold text-sm text-google-text dark:text-google-dark-text">
                Scanability Guidance
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-google-secondary dark:text-google-dark-secondary">
                Contrast {report.contrastRatio}:1
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getGradeColor(
                  report.grade
                )}`}
              >
                Grade {report.grade} ({report.score}%)
              </span>
            </div>
          </div>

          {report.advice.length === 0 ? (
            <div className="mt-3 flex items-start gap-2.5 text-xs text-google-secondary dark:text-google-dark-secondary bg-google-success-light/40 dark:bg-green-950/20 p-3 rounded-xl border border-green-200 dark:border-green-900/50">
              <Check className="w-4 h-4 text-google-success shrink-0 mt-0.5" />
              <p>
                <strong>Optimal Scan Reliability:</strong> High color contrast, safe quiet zone, and balanced error correction ensure this code can be read quickly on all iOS and Android devices.
              </p>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {report.advice.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    item.type === 'critical'
                      ? 'bg-red-50 text-red-900 border-red-200 dark:bg-red-950/40 dark:text-red-200 dark:border-red-900'
                      : item.type === 'warning'
                      ? 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900'
                      : 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/40 dark:text-blue-200 dark:border-blue-900'
                  }`}
                >
                  <AlertTriangle
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      item.type === 'critical'
                        ? 'text-google-error'
                        : item.type === 'warning'
                        ? 'text-amber-600'
                        : 'text-google-blue'
                    }`}
                  />
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-0.5 opacity-90 leading-relaxed">{item.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Share Modal */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={title || 'QR Code'}
        payload={payload}
        style={style}
      />
    </div>
  );
};
