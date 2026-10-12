import React, { useEffect, useState } from 'react';
import { dynamicQRService } from '../services/dynamicQRService';
import type { DynamicQRLink } from '../services/dynamicQRService';
import { ExternalLink, PauseCircle, AlertTriangle, Loader2, ArrowRight } from 'lucide-react';

interface RedirectPageProps {
  shortCode: string;
}

export const RedirectPage: React.FC<RedirectPageProps> = ({ shortCode }) => {
  const [status, setStatus] = useState<'loading' | 'redirecting' | 'paused' | 'not-found'>('loading');
  const [targetLink, setTargetLink] = useState<DynamicQRLink | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function handleRedirect() {
      try {
        const link = await dynamicQRService.resolveLink(shortCode);
        if (isCancelled) return;

        if (!link) {
          setStatus('not-found');
          return;
        }

        setTargetLink(link);

        if (!link.isActive) {
          setStatus('paused');
          return;
        }

        // Trigger real scan telemetry in background asynchronously without blocking navigation
        dynamicQRService.recordScan(link.id).catch((telemetryErr) => {
          console.warn('[RedirectPage] Scan telemetry background notice:', telemetryErr);
        });

        setStatus('redirecting');

        // Instant redirect - 0ms delay! Ensure absolute protocol
        const target = /^https?:\/\//i.test(link.destinationUrl)
          ? link.destinationUrl
          : `https://${link.destinationUrl}`;
        window.location.replace(target);
      } catch (err) {
        console.error('[RedirectPage] Error resolving link:', err);
        if (!isCancelled) {
          setStatus('not-found');
        }
      }
    }

    handleRedirect();

    return () => {
      isCancelled = true;
    };
  }, [shortCode]);

  const handleManualProceed = () => {
    if (targetLink?.destinationUrl) {
      const target = /^https?:\/\//i.test(targetLink.destinationUrl)
        ? targetLink.destinationUrl
        : `https://${targetLink.destinationUrl}`;
      window.location.replace(target);
    }
  };

  const handleReturnHome = () => {
    window.location.hash = 'landing';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-google-dark-bg text-google-text dark:text-google-dark-text">
      <div className="max-w-md w-full bg-white dark:bg-google-dark-surface rounded-3xl border border-google-border dark:border-google-dark-border p-8 shadow-xl text-center">
        {/* Brand logo header */}
        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-google-blue text-xs font-semibold">
          <div className="w-2 h-2 rounded-full bg-google-blue animate-ping" />
          <span>Qrixo Smart Dynamic Router</span>
        </div>

        {status === 'loading' && (
          <div className="py-8 space-y-4">
            <Loader2 className="w-10 h-10 text-google-blue animate-spin mx-auto" />
            <h2 className="text-lg font-bold">Verifying destination...</h2>
            <p className="text-xs text-google-secondary font-mono">
              Resolving /{shortCode}
            </p>
          </div>
        )}

        {status === 'redirecting' && targetLink && (
          <div className="py-4 space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-google-blue flex items-center justify-center mx-auto shadow-inner">
              <ExternalLink className="w-8 h-8 animate-pulse" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">Redirecting you...</h2>
              <p className="text-xs text-google-secondary mt-1">
                Campaign: <span className="font-semibold text-google-text dark:text-google-dark-text">{targetLink.title}</span>
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-google-dark-elevated border border-google-border dark:border-google-dark-border text-left">
              <span className="text-[10px] text-google-secondary font-semibold uppercase tracking-wider block mb-1">
                Destination Target
              </span>
              <p className="text-xs font-mono text-google-blue break-all">
                {targetLink.destinationUrl}
              </p>
            </div>

            <p className="text-xs text-google-secondary">
              Redirecting automatically...
            </p>

            <button
              onClick={handleManualProceed}
              className="w-full py-3 px-4 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold shadow-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Proceed to destination now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {status === 'paused' && targetLink && (
          <div className="py-4 space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mx-auto">
              <PauseCircle className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-amber-700 dark:text-amber-400">
                Campaign Paused
              </h2>
              <p className="text-xs text-google-secondary mt-2 leading-relaxed">
                This dynamic QR code campaign ({targetLink.title}) has been temporarily paused by its organizer.
              </p>
            </div>

            <button
              onClick={handleReturnHome}
              className="w-full py-2.5 px-4 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover text-xs font-semibold text-google-text dark:text-google-dark-text transition-colors"
            >
              Go to Qrixo Home
            </button>
          </div>
        )}

        {status === 'not-found' && (
          <div className="py-4 space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/40 text-google-error flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-google-error">
                Dynamic Link Not Found
              </h2>
              <p className="text-xs text-google-secondary mt-2 leading-relaxed">
                The code <span className="font-mono font-bold text-google-text dark:text-google-dark-text">/{shortCode}</span> does not match any active dynamic campaigns or may have been deleted.
              </p>
            </div>

            <button
              onClick={handleReturnHome}
              className="w-full py-2.5 px-4 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold transition-colors"
            >
              Return to Qrixo Studio
            </button>
          </div>
        )}

        {/* Footer info */}
        <div className="mt-8 pt-4 border-t border-google-border dark:border-google-dark-border text-[11px] text-google-secondary flex items-center justify-center gap-1.5">
          <span>Protected by Qrixo Safe Routing</span>
          <span>&bull;</span>
          <span>SSL Verified</span>
        </div>
      </div>
    </div>
  );
};
