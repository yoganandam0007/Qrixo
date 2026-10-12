import React, { useEffect, useRef, useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import type { DynamicQRLink } from '../../services/dynamicQRService';
import { dynamicQRService } from '../../services/dynamicQRService';
import {
  X,
  Copy,
  Check,
  Download,
  ExternalLink,
  Palette,
  Sparkles,
} from 'lucide-react';

interface DynamicQRModalProps {
  link: DynamicQRLink | null;
  isOpen: boolean;
  onClose: () => void;
  onEditInStudio?: (link: DynamicQRLink) => void;
}

export const DynamicQRModal: React.FC<DynamicQRModalProps> = ({
  link,
  isOpen,
  onClose,
  onEditInStudio,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const redirectUrl = link ? dynamicQRService.getRedirectUrl(link.shortCode) : '';

  useEffect(() => {
    if (!isOpen || !link || !containerRef.current) return;

    containerRef.current.innerHTML = '';
    const instance = new QRCodeStyling({
      width: 260,
      height: 260,
      data: redirectUrl,
      dotsOptions: {
        color: '#1A73E8',
        type: 'rounded',
      },
      cornersSquareOptions: {
        color: '#1A73E8',
        type: 'extra-rounded',
      },
      cornersDotOptions: {
        color: '#1A73E8',
        type: 'dot',
      },
      backgroundOptions: {
        color: '#FFFFFF',
      },
      margin: 8,
    });
    qrRef.current = instance;
    instance.append(containerRef.current);
  }, [isOpen, link, redirectUrl]);

  if (!isOpen || !link) return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(redirectUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDownload = async () => {
    if (!qrRef.current) return;
    setDownloading(true);
    try {
      await qrRef.current.download({
        name: `${link.shortCode}-dynamic-qr`,
        extension: 'png',
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white dark:bg-google-dark-surface rounded-3xl border border-google-border dark:border-google-dark-border p-6 max-w-lg w-full shadow-2xl relative animate-in fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-google-border dark:border-google-dark-border">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-google-blue">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
                {link.title}
              </h3>
              <p className="text-[11px] text-google-secondary font-mono">
                Code: {link.shortCode}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-google-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QR Display Card */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="p-4 bg-white rounded-2xl border border-google-border dark:border-google-dark-border shadow-sm">
            <div ref={containerRef} className="flex items-center justify-center" />
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-google-secondary">
            <span
              className={`w-2 h-2 rounded-full ${
                link.isActive ? 'bg-google-success' : 'bg-amber-500'
              }`}
            />
            <span>
              {link.isActive ? 'Active Dynamic Routing' : 'Routing Currently Paused'}
            </span>
            <span>&bull;</span>
            <span className="font-semibold text-google-blue">
              {link.totalScans} verified scans
            </span>
          </div>
        </div>

        {/* Smart Redirect URL Box */}
        <div className="mt-2 p-3 rounded-2xl bg-gray-50 dark:bg-google-dark-elevated border border-google-border dark:border-google-dark-border">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold text-google-secondary uppercase tracking-wider">
              Scannable Redirect Endpoint
            </span>
            <a
              href={redirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-google-blue hover:underline inline-flex items-center gap-1 font-medium"
            >
              <span>Open Link</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={redirectUrl}
              className="flex-1 px-3 py-1.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs font-mono text-google-text dark:text-google-dark-text select-all focus:outline-none"
            />
            <button
              onClick={handleCopyUrl}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-google-dark-surface border border-google-border dark:border-google-dark-border hover:bg-google-hover text-xs font-semibold text-google-text dark:text-google-dark-text inline-flex items-center gap-1.5 transition-colors shadow-xs"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 text-google-success" />
                  <span className="text-google-success">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-google-secondary" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/localhost|127\.0\.0\.1/.test(redirectUrl) && (
            <p className="mt-2 text-[10px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-2 rounded-xl leading-tight">
              Notice: URL uses localhost. When testing with a mobile phone, connect phone &amp; PC to the same Wi-Fi and set your computer&apos;s network IP address in Dynamic QR settings.
            </p>
          )}

          <div className="mt-2 text-[11px] text-google-secondary flex items-center gap-1">
            <span>Points to:</span>
            <span className="font-mono text-google-text dark:text-google-dark-text truncate max-w-xs font-medium">
              {link.destinationUrl}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col sm:flex-row items-center gap-2">
          {onEditInStudio && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditInStudio(link);
              }}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-semibold text-google-text dark:text-google-dark-text inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Palette className="w-4 h-4 text-google-blue" />
              <span>Customize in Studio</span>
            </button>
          )}

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold shadow-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Downloading...' : 'Download QR PNG'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
