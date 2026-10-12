import React from 'react';
import { Shield, Printer, CheckCircle2, BookOpen } from 'lucide-react';

export const HelpPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <div className="pb-6 mb-6 border-b border-google-border dark:border-google-dark-border">
        <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text tracking-tight flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-google-blue" />
          Help & Technical Guide
        </h1>
        <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1">
          Everything you need to know about QR scanability, print sizing, error correction, and protocols.
        </p>
      </div>

      <div className="space-y-6 text-xs text-google-secondary dark:text-google-dark-secondary leading-relaxed">
        {/* Physical Print Sizing Rule */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Printer className="w-4 h-4 text-google-blue" />
            <h2 className="font-bold text-sm text-google-text dark:text-google-dark-text">
              The 10:1 Distance-to-Size Formula for Printing
            </h2>
          </div>
          <p className="mb-3">
            To ensure reliable scanning on smartphones without awkward leaning or zooming, follow the optical ratio:
          </p>
          <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 font-mono text-google-blue font-bold text-center text-sm mb-3">
            Minimum QR Width = Scanning Distance / 10
          </div>
          <ul className="space-y-1.5 list-disc pl-5">
            <li><strong>Business Card (Handheld ~15 cm):</strong> Minimum 1.5 cm x 1.5 cm (0.6 in).</li>
            <li><strong>Restaurant Table Tent (~30 cm):</strong> Minimum 3.0 cm x 3.0 cm (1.2 in).</li>
            <li><strong>Poster or Noticeboard (~1.5 m):</strong> Minimum 15 cm x 15 cm (6.0 in).</li>
            <li><strong>Billboard or Window Display (~5 m):</strong> Minimum 50 cm x 50 cm (20 in).</li>
          </ul>
        </div>

        {/* Error Correction Levels Explained */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-google-success" />
            <h2 className="font-bold text-sm text-google-text dark:text-google-dark-text">
              Error Correction Levels Explained
            </h2>
          </div>
          <p className="mb-4">
            Reed-Solomon error correction allows QR codes to be successfully decoded even when parts are obscured, damaged, or overlaid with a company logo.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl border border-google-border dark:border-google-dark-border">
              <h3 className="font-bold text-google-text dark:text-google-dark-text">Level L (Low) — 7%</h3>
              <p className="text-[11px] mt-1">Lightest data density. Recommended for simple clean URLs displayed on screens without logos.</p>
            </div>
            <div className="p-3.5 rounded-xl border border-google-border dark:border-google-dark-border">
              <h3 className="font-bold text-google-text dark:text-google-dark-text">Level M (Medium) — 15%</h3>
              <p className="text-[11px] mt-1">Standard industry default. Excellent balance of data density and scan speed for general use.</p>
            </div>
            <div className="p-3.5 rounded-xl border border-google-border dark:border-google-dark-border">
              <h3 className="font-bold text-google-text dark:text-google-dark-text">Level Q (Quartile) — 25%</h3>
              <p className="text-[11px] mt-1">Recovers up to a quarter of damaged modules. Recommended whenever you add a center logo.</p>
            </div>
            <div className="p-3.5 rounded-xl border border-google-border dark:border-google-dark-border">
              <h3 className="font-bold text-google-text dark:text-google-dark-text">Level H (High) — 30%</h3>
              <p className="text-[11px] mt-1">Maximum recovery capability. Essential for industrial packaging, outdoors, or large logos.</p>
            </div>
          </div>
        </div>

        {/* Golden Rules for Scan Reliability */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-google-blue" />
            <h2 className="font-bold text-sm text-google-text dark:text-google-dark-text">
              Golden Rules for 100% Scan Reliability
            </h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-google-blue shrink-0 mt-2" />
              <p><strong>Maintain high color contrast:</strong> Always maintain a contrast ratio of at least 4.5:1 (preferably 7:1) between foreground dots and background surface.</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-google-blue shrink-0 mt-2" />
              <p><strong>Always preserve the Quiet Zone:</strong> Keep a clear border margin around the QR code so sensors can isolate the code from graphics and borders.</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-google-blue shrink-0 mt-2" />
              <p><strong>Test on actual physical devices before batch printing:</strong> Never send a design to a commercial print run without scanning a 100% scale printed sample with both iOS and Android cameras.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
