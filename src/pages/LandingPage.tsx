import React, { useState } from 'react';
import {
  Globe,
  Sparkles,
  Zap,
  Shield,
  ArrowRight,
  Palette,
  Sliders,
} from 'lucide-react';
import { QRPreview } from '../components/studio/QRPreview';
import { ExportModal } from '../components/studio/ExportModal';
import { PrintPreviewModal } from '../components/studio/PrintPreviewModal';
import type { QRStyleConfig } from '../types/qr';

interface LandingPageProps {
  onNavigateToStudio: () => void;
  onNavigateToPricing: () => void;
  onNavigateToDynamic: () => void;
  onNavigateToHelp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateToStudio,
  onNavigateToPricing,
  onNavigateToDynamic,
  onNavigateToHelp,
}) => {
  const [demoUrl, setDemoUrl] = useState('https://qrixo.app');
  const [demoColor, setDemoColor] = useState('#1A73E8');
  const [demoDot, setDemoDot] = useState<QRStyleConfig['dotType']>('rounded');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const demoStyle: QRStyleConfig = {
    foregroundColor: demoColor,
    backgroundColor: '#FFFFFF',
    transparentBackground: false,
    dotType: demoDot,
    cornerSquareType: 'extra-rounded',
    cornerDotType: 'dot',
    errorCorrectionLevel: 'Q',
    margin: 16,
    size: 512,
    logoSize: 0.22,
    logoMargin: 4,
    logoBackground: true,
  };

  return (
    <div className="space-y-20 py-8">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-google-blue dark:bg-blue-950/40 dark:text-google-blue-dark text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Google Workspace-Inspired Customization Studio</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-google-text dark:text-google-dark-text tracking-tight leading-tight">
            Create QR codes that look as good as they work.
          </h1>

          <p className="text-base sm:text-lg text-google-secondary dark:text-google-dark-secondary mt-4 leading-relaxed">
            Generate, customize, and download beautiful QR codes in seconds.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <button
              onClick={onNavigateToStudio}
              type="button"
              className="px-6 py-3 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-sm font-semibold shadow-md transition-all flex items-center gap-2 group"
            >
              <span>Create a QR code</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <button
              onClick={onNavigateToDynamic}
              type="button"
              className="px-6 py-3 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover text-google-text dark:text-google-dark-text text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <Zap className="w-4 h-4 text-google-blue" />
              <span>Dynamic QR Codes</span>
            </button>
          </div>
        </div>

        {/* Live Functional Mini-Generator Preview in Hero */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-google-dark-surface rounded-3xl border border-google-border dark:border-google-dark-border p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row gap-8 items-center">
            {/* Quick Interactive Controls */}
            <div className="flex-1 space-y-5 w-full">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-google-blue block mb-1">
                  Try It Live
                </span>
                <h3 className="text-lg font-bold text-google-text dark:text-google-dark-text">
                  Instant Interactive Preview
                </h3>
                <p className="text-xs text-google-secondary mt-1">
                  Type any URL below and select styling to see the real QR engine update live.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Target Destination URL
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-google-secondary absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-google-border text-xs focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Brand Color Accent
                </label>
                <div className="flex items-center gap-2">
                  {['#1A73E8', '#0D652D', '#681DA8', '#C5221F', '#202124'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setDemoColor(color)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        demoColor === color ? 'scale-110 border-white ring-2 ring-google-blue' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Module Dot Geometry
                </label>
                <div className="flex items-center gap-2">
                  {[
                    { id: 'rounded', label: 'Rounded' },
                    { id: 'dots', label: 'Dots' },
                    { id: 'classy', label: 'Classy' },
                    { id: 'square', label: 'Square' },
                  ].map((dot) => (
                    <button
                      key={dot.id}
                      type="button"
                      onClick={() => setDemoDot(dot.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        demoDot === dot.id
                          ? 'bg-blue-50 border-google-blue text-google-blue font-semibold'
                          : 'border-google-border hover:bg-google-hover text-google-secondary'
                      }`}
                    >
                      {dot.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onNavigateToStudio}
                  className="w-full py-2.5 px-4 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <span>Open Full Customization Studio</span>
                  <Sliders className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Live QR Output Preview */}
            <div className="w-full md:w-80 flex justify-center">
              <QRPreview
                payload={demoUrl}
                style={demoStyle}
                title="Qrixo Live Preview"
                caption="Point your camera to scan"
                onOpenExportModal={() => setIsExportOpen(true)}
                onOpenPrintModal={() => setIsPrintOpen(true)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-google-text dark:text-google-dark-text tracking-tight">
            Engineered for reliability, design, and usability
          </h2>
          <p className="text-xs sm:text-sm text-google-secondary dark:text-google-dark-secondary mt-2">
            No fake mockups or decorative simulations. Every feature is powered by ISO-compliant QR generation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-google-blue flex items-center justify-center mb-4">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-2">
              Automated Scanability Auditing
            </h3>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary leading-relaxed">
              Real-time WCAG contrast calculation and quiet zone auditing ensure your codes never fail on real smartphone cameras in low light.
            </p>
          </div>

          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center mb-4">
              <Palette className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-2">
              Advanced Visual Studio
            </h3>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary leading-relaxed">
              Customize module geometry, corner eye frames, center logos with automatic Error Correction protection, and transparent backgrounds.
            </p>
          </div>

          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-950/40 text-google-success flex items-center justify-center mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-2">
              Multi-Format High-Res Export
            </h3>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary leading-relaxed">
              Export in vector SVG for billboards, ultra-high resolution PNG (up to 4096px), and print-ready display cards with custom titles and captions.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Supported 12 Data Types */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white dark:bg-google-dark-surface rounded-3xl border border-google-border dark:border-google-dark-border p-8 sm:p-12 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-google-text dark:text-google-dark-text tracking-tight">
              12 Supported QR Data Formats
            </h2>
            <p className="text-xs sm:text-sm text-google-secondary dark:text-google-dark-secondary mt-2">
              Formatted and escaped strictly according to international technical standards.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { name: 'Website URL', desc: 'Auto-prefixed https://' },
              { name: 'Plain Text', desc: 'Multi-line raw text' },
              { name: 'Wi-Fi Network', desc: 'WPA/WEP escaped' },
              { name: 'vCard 3.0', desc: 'Complete contact card' },
              { name: 'UPI Payment', desc: 'Instant UPI URI' },
              { name: 'WhatsApp', desc: 'Direct chat & text' },
              { name: 'Phone Call', desc: 'Direct dialer prompt' },
              { name: 'SMS Message', desc: 'Recipient & body' },
              { name: 'Email Draft', desc: 'Mailto with subject' },
              { name: 'Location Map', desc: 'Coordinates & maps' },
              { name: 'Calendar Event', desc: 'iCalendar VEVENT' },
              { name: 'App Store', desc: 'iOS & Play store links' },
            ].map((item) => (
              <div
                key={item.name}
                className="p-3.5 rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50/50 dark:bg-google-dark-elevated text-center"
              >
                <p className="font-semibold text-xs text-google-text dark:text-google-dark-text">
                  {item.name}
                </p>
                <p className="text-[10px] text-google-secondary mt-0.5">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Static vs Dynamic QR Explanation Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-3xl border border-blue-200 dark:border-blue-900/60 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-google-blue">
              Architecture Clarity
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-google-text dark:text-google-dark-text tracking-tight">
              Know when to use Static vs Dynamic QR Codes
            </h2>
            <p className="text-xs sm:text-sm text-google-secondary dark:text-google-dark-secondary leading-relaxed">
              Static codes are free forever, encode information directly, and never expire. Dynamic codes route through smart redirects, allowing you to change your destination URL after printing and inspect real scanner telemetry.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={onNavigateToStudio}
              className="px-5 py-3 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold shadow-sm transition-colors"
            >
              Create Free Static QR
            </button>
            <button
              onClick={onNavigateToDynamic}
              className="px-5 py-3 rounded-xl border border-google-border bg-white dark:bg-google-dark-surface hover:bg-google-hover text-google-text dark:text-google-dark-text text-xs font-semibold transition-colors"
            >
              Explore Dynamic Routing
            </button>
          </div>
        </div>
      </section>

      {/* 5. Pricing & Docs Navigation Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-2xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface gap-4">
          <div>
            <h3 className="font-bold text-sm text-google-text dark:text-google-dark-text">
              Looking for Pro and Business Features?
            </h3>
            <p className="text-xs text-google-secondary mt-0.5">
              Check out our straightforward pricing plans or read technical guides on print dimensions.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateToPricing}
              className="px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold transition-colors"
            >
              View Pricing (₹0 / ₹99 / ₹299)
            </button>
            <button
              onClick={onNavigateToHelp}
              className="px-4 py-2 rounded-xl border border-google-border hover:bg-google-hover text-xs font-semibold transition-colors text-google-text dark:text-google-dark-text"
            >
              Technical Docs
            </button>
          </div>
        </div>
      </section>

      {/* Modals for hero interactive generator */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        payload={demoUrl}
        style={demoStyle}
        defaultTitle="qrixo-hero-preview"
      />
      <PrintPreviewModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        payload={demoUrl}
        style={demoStyle}
        title="Qrixo Hero Preview"
        caption="Point your camera to scan"
      />
    </div>
  );
};
