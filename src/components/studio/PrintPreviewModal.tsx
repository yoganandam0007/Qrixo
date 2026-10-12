import React, { useRef, useEffect } from 'react';
import QRCodeStyling from 'qr-code-styling';
import type { DrawType, ErrorCorrectionLevel } from 'qr-code-styling';
import type { QRStyleConfig } from '../../types/qr';
import { X, Printer } from 'lucide-react';

interface PrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: string;
  style: QRStyleConfig;
  title?: string;
  caption?: string;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  isOpen,
  onClose,
  payload,
  style,
  title = 'Scan QR Code',
  caption = 'Point your smartphone camera to open link',
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    canvasRef.current.innerHTML = '';
    const instance = new QRCodeStyling({
      width: 320,
      height: 320,
      type: 'canvas' as DrawType,
      data: payload.trim() || 'https://qrixo.app',
      image: style.logoUrl || undefined,
      margin: style.margin,
      qrOptions: {
        errorCorrectionLevel: style.errorCorrectionLevel as ErrorCorrectionLevel,
      },
      imageOptions: {
        hideBackgroundDots: true,
        imageSize: style.logoSize,
        margin: style.logoMargin,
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

    instance.append(canvasRef.current);
  }, [isOpen, payload, style]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border shadow-2xl max-w-lg w-full p-6 animate-in fade-in duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-google-border dark:border-google-dark-border no-print">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-google-blue" />
            <h3 className="font-semibold text-base text-google-text dark:text-google-dark-text">
              Print-Ready Display Card
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-google-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Area */}
        <div
          ref={printRef}
          className="my-6 p-8 rounded-2xl border-2 border-google-border dark:border-gray-300 bg-white text-center flex flex-col items-center justify-center max-w-sm mx-auto shadow-md"
        >
          {title && (
            <h2 className="text-xl font-bold text-gray-900 tracking-tight mb-4">
              {title}
            </h2>
          )}

          <div
            ref={canvasRef}
            className="p-2 rounded-xl bg-white flex items-center justify-center border border-gray-100 shadow-2xs"
          />

          {caption && (
            <p className="text-xs text-gray-600 mt-4 font-medium max-w-xs leading-relaxed">
              {caption}
            </p>
          )}

          <div className="mt-6 pt-3 border-t border-gray-100 w-full flex items-center justify-between text-[10px] text-gray-400">
            <span>Created with Qrixo</span>
            <span>Reliable QR Technology</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-google-border dark:border-google-dark-border no-print">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-medium text-google-text dark:text-google-dark-text transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium shadow-sm transition-colors inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
