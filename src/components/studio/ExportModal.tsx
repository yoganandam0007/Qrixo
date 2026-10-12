import React, { useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import type { FileExtension, DrawType, ErrorCorrectionLevel } from 'qr-code-styling';
import type { QRStyleConfig } from '../../types/qr';
import { X, Download, Check, FileCode, Image as ImageIcon, Loader2 } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: string;
  style: QRStyleConfig;
  defaultTitle?: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  payload,
  style,
  defaultTitle = 'qrixo-qr-code',
}) => {
  const [format, setFormat] = useState<FileExtension>('png');
  const [dimension, setDimension] = useState<number>(style.size || 1024);
  const [filename, setFilename] = useState<string>(
    defaultTitle.toLowerCase().replace(/[^a-z0-9_-]/g, '-') || 'qrixo-qr'
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDownload = async () => {
    try {
      setIsExporting(true);
      setErrorMsg(null);

      const effectiveData = payload.trim() || 'https://qrixo.app';

      const exportInstance = new QRCodeStyling({
        width: dimension,
        height: dimension,
        type: (format === 'svg' ? 'svg' : 'canvas') as DrawType,
        data: effectiveData,
        image: style.logoUrl || undefined,
        margin: style.margin,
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
          type: style.dotType,
          color: style.foregroundColor,
        },
        cornersSquareOptions: {
          type: style.cornerSquareType,
          color: style.cornerSquareColor || style.foregroundColor,
        },
        cornersDotOptions: {
          type: style.cornerDotType,
          color: style.cornerDotColor || style.foregroundColor,
        },
        backgroundOptions: {
          color: style.transparentBackground ? 'transparent' : style.backgroundColor,
        },
      });

      if (style.frameStyle && style.frameStyle !== 'none' && format !== 'svg') {
        const rawBlob = await exportInstance.getRawData('png');
        if (rawBlob) {
          const img = new Image();
          const objUrl = URL.createObjectURL(rawBlob);
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = objUrl;
          });

          const bannerHeight = Math.round(dimension * 0.16);
          const borderWidth = Math.max(6, Math.round(dimension * 0.025));
          const padding = Math.round(dimension * 0.06); // 6% clear quiet zone between frame and QR

          const canvas = document.createElement('canvas');
          const isTopOrBottom = style.frameStyle === 'top-banner' || style.frameStyle === 'bottom-banner';
          canvas.width = dimension + (padding * 2) + (borderWidth * 2);
          canvas.height = dimension + (padding * 2) + (borderWidth * 2) + (isTopOrBottom ? bannerHeight : (bannerHeight + padding));

          const ctx = canvas.getContext('2d');

          if (ctx) {
            const frameColor = style.frameColor || style.foregroundColor || '#1A73E8';
            const frameTextColor = style.frameTextColor || '#FFFFFF';
            const text = (style.frameText || 'SCAN ME').toUpperCase();

            // Background
            ctx.fillStyle = style.transparentBackground ? 'rgba(0,0,0,0)' : (style.backgroundColor || '#FFFFFF');
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            if (style.frameStyle === 'top-banner') {
              // Top banner
              ctx.fillStyle = frameColor;
              ctx.fillRect(borderWidth, borderWidth, canvas.width - (borderWidth * 2), bannerHeight);

              // Banner text
              ctx.fillStyle = frameTextColor;
              ctx.font = `bold ${Math.round(bannerHeight * 0.42)}px Inter, system-ui, sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, canvas.width / 2, borderWidth + (bannerHeight / 2));

              // QR image with clean quiet zone
              ctx.drawImage(img, borderWidth + padding, borderWidth + bannerHeight + padding, dimension, dimension);

              // Outer frame border
              ctx.strokeStyle = frameColor;
              ctx.lineWidth = borderWidth;
              ctx.strokeRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth);
            } else if (style.frameStyle === 'pill-badge') {
              // QR image
              ctx.drawImage(img, borderWidth + padding, borderWidth + padding, dimension, dimension);

              // Box border around QR
              ctx.strokeStyle = frameColor;
              ctx.lineWidth = borderWidth;
              ctx.strokeRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, dimension + (padding * 2) + borderWidth);

              // Pill badge
              const pillW = Math.min(canvas.width * 0.7, Math.max(180, text.length * bannerHeight * 0.4));
              const pillH = Math.round(bannerHeight * 0.85);
              const pillX = (canvas.width - pillW) / 2;
              const pillY = dimension + (padding * 2) + (borderWidth * 2) + Math.round(padding * 0.4);

              ctx.fillStyle = frameColor;
              ctx.beginPath();
              ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
              ctx.fill();

              ctx.fillStyle = frameTextColor;
              ctx.font = `bold ${Math.round(pillH * 0.45)}px Inter, system-ui, sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, canvas.width / 2, pillY + (pillH / 2));
            } else if (style.frameStyle === 'polaroid') {
              // White Polaroid card
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, canvas.width, canvas.height);

              // Card subtle border
              ctx.strokeStyle = '#E5E7EB';
              ctx.lineWidth = Math.max(2, Math.round(borderWidth * 0.4));
              ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

              // QR image
              ctx.drawImage(img, borderWidth + padding, borderWidth + padding, dimension, dimension);

              // Polaroid text
              ctx.fillStyle = frameColor;
              ctx.font = `bold ${Math.round(bannerHeight * 0.42)}px Inter, system-ui, sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, canvas.width / 2, dimension + (padding * 2) + (bannerHeight / 2));
            } else {
              // Bottom banner (default)
              const bannerY = canvas.height - borderWidth - bannerHeight;

              // QR image with clean quiet zone
              ctx.drawImage(img, borderWidth + padding, borderWidth + padding, dimension, dimension);

              // Bottom banner
              ctx.fillStyle = frameColor;
              ctx.fillRect(borderWidth, bannerY, canvas.width - (borderWidth * 2), bannerHeight);

              // Banner text
              ctx.fillStyle = frameTextColor;
              ctx.font = `bold ${Math.round(bannerHeight * 0.42)}px Inter, system-ui, sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, canvas.width / 2, bannerY + (bannerHeight / 2));

              // Outer frame border
              ctx.strokeStyle = frameColor;
              ctx.lineWidth = borderWidth;
              ctx.strokeRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth);
            }

            URL.revokeObjectURL(objUrl);

            const framedBlob: Blob = await new Promise((resolve) => {
              canvas.toBlob((b) => resolve(b || rawBlob), `image/${format}`);
            });

            const link = document.createElement('a');
            link.href = URL.createObjectURL(framedBlob);
            link.download = `${filename.trim() || 'qrixo-qr'}.${format}`;
            link.click();
            URL.revokeObjectURL(link.href);

            setExportSuccess(true);
            setTimeout(() => {
              setExportSuccess(false);
              onClose();
            }, 1500);
            return;
          }
        }
      }

      await exportInstance.download({
        name: filename.trim() || 'qrixo-qr',
        extension: format,
      });

      setExportSuccess(true);
      setTimeout(() => {
        setExportSuccess(false);
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error('[ExportModal] Download failed:', err);
      setErrorMsg(err?.message || 'Failed to generate download file. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-google-border dark:border-google-dark-border">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-google-blue" />
            <h3 className="font-semibold text-base text-google-text dark:text-google-dark-text">
              Export QR Code
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-google-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 py-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              File Name
            </label>
            <div className="flex items-center">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-l-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-sm focus:outline-none focus:border-google-blue"
              />
              <span className="px-3.5 py-2 bg-gray-100 dark:bg-google-dark-elevated border-y border-r border-google-border dark:border-google-dark-border rounded-r-xl text-xs font-mono text-google-secondary">
                .{format}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              File Format
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['png', 'svg', 'jpeg', 'webp'] as FileExtension[]).map((ext) => (
                <button
                  key={ext}
                  type="button"
                  onClick={() => setFormat(ext)}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium uppercase transition-all flex flex-col items-center gap-1 ${
                    format === ext
                      ? 'border-google-blue bg-blue-50/50 dark:bg-blue-950/20 text-google-blue font-bold ring-1 ring-google-blue'
                      : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text'
                  }`}
                >
                  {ext === 'svg' ? (
                    <FileCode className="w-4 h-4 text-purple-600" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-google-blue" />
                  )}
                  <span>{ext}</span>
                </button>
              ))}
            </div>
            {format === 'svg' && (
              <p className="mt-1.5 text-[11px] text-google-secondary">
                Scalable Vector Graphics (SVG) has infinite resolution, ideal for large print banners & billboards.
              </p>
            )}
          </div>

          {format !== 'svg' && (
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Resolution (Dimensions)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[512, 1024, 2048, 4096].map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setDimension(res)}
                    className={`py-2 rounded-xl border text-xs transition-all ${
                      dimension === res
                        ? 'border-google-blue bg-blue-50/50 dark:bg-blue-950/20 text-google-blue font-semibold ring-1 ring-google-blue'
                        : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text'
                    }`}
                  >
                    {res}px
                    <span className="block text-[9px] text-google-secondary">
                      {res >= 2048 ? 'Print Ultra' : res >= 1024 ? 'HD Print' : 'Web'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 text-google-error border border-red-200 text-xs">
              {errorMsg}
            </div>
          )}

          {exportSuccess && (
            <div className="p-3 rounded-xl bg-green-50 text-google-success border border-green-200 text-xs flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>Download started successfully!</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-google-border dark:border-google-dark-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-medium text-google-text dark:text-google-dark-text transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownload}
            className="px-5 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium shadow-sm transition-colors inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
