import React, { useState, useEffect } from 'react';
import type {
  QRType,
  QRConfig,
  QRStyleConfig,
  QRDataMap,
} from '../types/qr';
import { encodeQRData } from '../utils/encoders';
import type { EncodeResult } from '../utils/encoders';
import { QRTypeForms } from '../components/studio/QRTypeForms';
import { ColorControls } from '../components/studio/ColorControls';
import { ShapeControls } from '../components/studio/ShapeControls';
import { LogoControls } from '../components/studio/LogoControls';
import { SizeControls } from '../components/studio/SizeControls';
import { FrameControls } from '../components/studio/FrameControls';
import { QRPreview } from '../components/studio/QRPreview';
import { ExportModal } from '../components/studio/ExportModal';
import { PrintPreviewModal } from '../components/studio/PrintPreviewModal';
import { SaveModal } from '../components/studio/SaveModal';
import { ShareModal } from '../components/studio/ShareModal';
import { STYLE_PRESETS } from '../data/presets';
import {
  Globe,
  FileText,
  Wifi,
  Mail,
  Phone,
  MessageSquare,
  User,
  MessageCircle,
  MapPin,
  Calendar,
  Smartphone,
  CreditCard,
  RotateCcw,
  Undo2,
  Redo2,
  Dices,
  Bookmark,
  Share2,
  Palette,
  Shapes,
  Image as ImageIcon,
  Sliders,
  Sparkles,
  LayoutTemplate,
} from 'lucide-react';

const DEFAULT_STYLE: QRStyleConfig = {
  foregroundColor: '#1A73E8',
  backgroundColor: '#FFFFFF',
  transparentBackground: false,
  dotType: 'rounded',
  cornerSquareType: 'extra-rounded',
  cornerDotType: 'dot',
  errorCorrectionLevel: 'Q',
  margin: 16,
  size: 512,
  logoSize: 0.22,
  logoMargin: 4,
  logoBackground: true,
};

const DEFAULT_DATA: QRDataMap = {
  url: { url: 'https://qrixo.app' },
  text: { text: 'Welcome to Qrixo QR Studio! Customize, style, and download professional QR codes.' },
  wifi: { ssid: 'Office_Guest_WiFi', password: 'Password2026', encryption: 'WPA', hidden: false },
  email: { email: 'hello@example.com', subject: 'Project Inquiry', body: 'Hi, I would like to learn more.' },
  phone: { phone: '+1 555-019-2831' },
  sms: { phone: '+1 555-019-2831', message: 'Hi! Let me know when you are free to discuss.' },
  vcard: {
    firstName: 'Alex',
    lastName: 'Morgan',
    organization: 'Acme Design Co',
    jobTitle: 'Principal Designer',
    phone: '+1 555-019-2831',
    email: 'alex@acmedesign.co',
    url: 'https://acmedesign.co',
    city: 'San Francisco',
    state: 'CA',
    country: 'USA',
  },
  whatsapp: { phone: '15550192831', message: 'Hello! I am scanning your QR code from the event.' },
  location: { latitude: 37.7749, longitude: -122.4194, label: 'San Francisco' },
  event: {
    title: 'Qrixo Launch Summit 2026',
    startDateTime: '2026-11-20T10:00:00',
    endDateTime: '2026-11-20T17:00:00',
    location: 'Design Hall 4, West Wing',
    description: 'Annual gathering of digital product designers and creators.',
  },
  app: {
    platform: 'both',
    url: 'https://qrixo.app/download',
    iosUrl: 'https://apps.apple.com/app/qrixo',
    androidUrl: 'https://play.google.com/store/apps/details?id=com.qrixo',
  },
  upi: {
    pa: 'qrixostudio@okhdfcbank',
    pn: 'Qrixo Studio',
    am: '499.00',
    cu: 'INR',
    tn: 'Pro Studio Subscription',
  },
};

interface StudioPageProps {
  initialConfig?: QRConfig | null;
  onNavigateToLibrary?: () => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({
  initialConfig,
  onNavigateToLibrary,
}) => {
  // Main State
  const [activeType, setActiveType] = useState<QRType>(initialConfig?.type || 'url');
  const [dataMap, setDataMap] = useState<QRDataMap>({
    ...DEFAULT_DATA,
    ...(initialConfig?.type && initialConfig?.data
      ? { [initialConfig.type]: initialConfig.data }
      : {}),
  });
  const [style, setStyle] = useState<QRStyleConfig>(initialConfig?.style || DEFAULT_STYLE);
  const [title, setTitle] = useState<string>(initialConfig?.title || 'My QR Code');
  const [printLabels, setPrintLabels] = useState(
    initialConfig?.printLabels || { title: '', caption: '' }
  );

  // Undo / Redo State History
  const [history, setHistory] = useState<QRStyleConfig[]>([initialConfig?.style || DEFAULT_STYLE]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Active Customization Tab
  const [customTab, setCustomTab] = useState<'colors' | 'shapes' | 'logo' | 'frames' | 'size' | 'presets'>('colors');

  // Modals
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Encode payload and validate
  const [encodeResult, setEncodeResult] = useState<EncodeResult>(() =>
    encodeQRData(activeType, dataMap[activeType])
  );

  useEffect(() => {
    const res = encodeQRData(activeType, dataMap[activeType]);
    setEncodeResult(res);
  }, [activeType, dataMap]);

  useEffect(() => {
    if (initialConfig) {
      setActiveType(initialConfig.type);
      setDataMap((prev) => ({
        ...prev,
        [initialConfig.type]: initialConfig.data,
      }));
      setStyle(initialConfig.style);
      setTitle(initialConfig.title);
      if (initialConfig.printLabels) {
        setPrintLabels(initialConfig.printLabels);
      }
      setHistory([initialConfig.style]);
      setHistoryIndex(0);
    }
  }, [initialConfig]);

  const updateStyle = (updates: Partial<QRStyleConfig>, recordHistory = true) => {
    const nextStyle = { ...style, ...updates };
    setStyle(nextStyle);

    if (recordHistory) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(nextStyle);
      setHistory(newHistory.slice(-20));
      setHistoryIndex(newHistory.length - 1);
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setStyle(history[prevIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setStyle(history[nextIndex]);
    }
  };

  const handleReset = () => {
    updateStyle(DEFAULT_STYLE);
  };

  const handleRandomize = () => {
    const randomPreset = STYLE_PRESETS[Math.floor(Math.random() * STYLE_PRESETS.length)];
    const dots: QRStyleConfig['dotType'][] = ['rounded', 'dots', 'classy', 'classy-rounded', 'square', 'extra-rounded'];
    const randomDot = dots[Math.floor(Math.random() * dots.length)];

    updateStyle({
      ...randomPreset.style,
      dotType: randomDot,
    });
  };

  const qrTypesList: { type: QRType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { type: 'url', label: 'Website URL', icon: Globe },
    { type: 'text', label: 'Plain Text', icon: FileText },
    { type: 'wifi', label: 'Wi-Fi Network', icon: Wifi },
    { type: 'email', label: 'Email Draft', icon: Mail },
    { type: 'phone', label: 'Phone Call', icon: Phone },
    { type: 'sms', label: 'SMS Message', icon: MessageSquare },
    { type: 'vcard', label: 'vCard Contact', icon: User },
    { type: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
    { type: 'location', label: 'Location Map', icon: MapPin },
    { type: 'event', label: 'Calendar Event', icon: Calendar },
    { type: 'app', label: 'App Links', icon: Smartphone },
    { type: 'upi', label: 'UPI Payment', icon: CreditCard },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Studio Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-google-border dark:border-google-dark-border gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-100 text-google-blue dark:bg-blue-950/40 dark:text-google-blue-dark">
              Studio Editor
            </span>
            <span className="text-xs text-google-secondary dark:text-google-dark-secondary">
              100% Client-Side Generator
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text mt-1 tracking-tight">
            {title}
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          <button
            type="button"
            disabled={historyIndex <= 0}
            onClick={handleUndo}
            className="p-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover disabled:opacity-40 text-google-text dark:text-google-dark-text transition-colors"
            title="Undo appearance change"
          >
            <Undo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={historyIndex >= history.length - 1}
            onClick={handleRedo}
            className="p-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover disabled:opacity-40 text-google-text dark:text-google-dark-text transition-colors"
            title="Redo appearance change"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleRandomize}
            className="px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors inline-flex items-center gap-1.5"
            title="Randomize appearance with curated styles"
          >
            <Dices className="w-4 h-4 text-purple-600" />
            <span>Randomize</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors inline-flex items-center gap-1.5"
            title="Reset to classic black & white"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setIsShareOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors inline-flex items-center gap-1.5"
            title="Share QR Code"
          >
            <Share2 className="w-4 h-4 text-google-blue" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSaveOpen(true)}
            className="px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white font-medium shadow-sm transition-colors inline-flex items-center gap-1.5"
          >
            <Bookmark className="w-4 h-4" />
            <span>Save to Library</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Type Selector Grid */}
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-3">
              Select QR Code Data Type
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {qrTypesList.map((item) => {
                const Icon = item.icon;
                const isSelected = activeType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setActiveType(item.type)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center ${
                      isSelected
                        ? 'border-google-blue bg-blue-50/60 dark:bg-blue-950/30 text-google-blue font-semibold ring-1 ring-google-blue'
                        : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-secondary dark:text-google-dark-secondary'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[11px] truncate w-full">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Type-specific Data Inputs */}
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-google-text dark:text-google-dark-text mb-4 pb-2 border-b border-google-border dark:border-google-dark-border flex items-center justify-between">
              <span>{qrTypesList.find((t) => t.type === activeType)?.label} Details</span>
              <span className="text-[11px] font-normal text-google-secondary dark:text-google-dark-secondary">
                Auto-updates live preview
              </span>
            </h3>

            <QRTypeForms
              type={activeType}
              data={dataMap[activeType]}
              errors={encodeResult.errors}
              onChange={(updated) => {
                setDataMap((prev) => ({
                  ...prev,
                  [activeType]: updated,
                }));
              }}
            />
          </div>

          {/* 3. Customization Studio Tabs */}
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
            <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-google-dark-elevated rounded-xl mb-6 overflow-x-auto">
              {[
                { id: 'colors', label: 'Colors', icon: Palette },
                { id: 'shapes', label: 'Shapes', icon: Shapes },
                { id: 'frames', label: 'CTA Frames', icon: LayoutTemplate },
                { id: 'logo', label: 'Logo', icon: ImageIcon },
                { id: 'size', label: 'Size', icon: Sliders },
                { id: 'presets', label: 'Presets', icon: Sparkles },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isSelected = customTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCustomTab(tab.id as any)}
                    className={`flex-1 min-w-[85px] py-2 px-2.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                      isSelected
                        ? 'bg-white dark:bg-google-dark-surface text-google-blue dark:text-google-blue-dark shadow-xs font-semibold'
                        : 'text-google-secondary dark:text-google-dark-secondary hover:text-google-text'
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {customTab === 'colors' && (
              <ColorControls style={style} onChange={updateStyle} />
            )}

            {customTab === 'shapes' && (
              <ShapeControls style={style} onChange={updateStyle} />
            )}

            {customTab === 'frames' && (
              <FrameControls style={style} onChange={updateStyle} />
            )}

            {customTab === 'logo' && (
              <LogoControls style={style} onChange={updateStyle} />
            )}

            {customTab === 'size' && (
              <SizeControls
                style={style}
                printLabels={printLabels}
                onChange={updateStyle}
                onUpdateLabels={setPrintLabels}
              />
            )}

            {customTab === 'presets' && (
              <div className="space-y-4">
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
                  1-Click Ready-to-Use Designer Presets
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STYLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => updateStyle(preset.style)}
                      className="p-3.5 rounded-xl border border-google-border dark:border-google-dark-border hover:border-google-blue hover:bg-blue-50/20 text-left transition-all flex items-start gap-3 group"
                    >
                      <div
                        className="w-8 h-8 rounded-lg shrink-0 border border-black/10 shadow-2xs mt-0.5"
                        style={{ backgroundColor: preset.previewColor }}
                      />
                      <div>
                        <h4 className="text-xs font-semibold text-google-text dark:text-google-dark-text group-hover:text-google-blue transition-colors">
                          {preset.name}
                        </h4>
                        <p className="text-[11px] text-google-secondary dark:text-google-dark-secondary mt-0.5 leading-snug">
                          {preset.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Sticky Follow-Scroll Preview) */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-6 lg:max-h-[calc(100vh-3.5rem)] lg:overflow-y-auto pr-1">
          <QRPreview
            payload={encodeResult.encoded}
            style={style}
            title={printLabels.title}
            caption={printLabels.caption}
            onOpenExportModal={() => setIsExportOpen(true)}
            onOpenPrintModal={() => setIsPrintOpen(true)}
            onOpenShareModal={() => setIsShareOpen(true)}
          />
        </div>
      </div>

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={title}
        payload={encodeResult.encoded}
        style={style}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        payload={encodeResult.encoded}
        style={style}
        defaultTitle={title}
      />

      <PrintPreviewModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        payload={encodeResult.encoded}
        style={style}
        title={printLabels.title || title}
        caption={printLabels.caption}
      />

      <SaveModal
        isOpen={isSaveOpen}
        onClose={() => setIsSaveOpen(false)}
        config={{
          id: initialConfig?.id || 'qr_' + Math.random().toString(36).substring(2, 9),
          title: title,
          type: activeType,
          data: dataMap[activeType],
          style: style,
          printLabels: printLabels,
          createdAt: initialConfig?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }}
        onSaved={(saved) => {
          setTitle(saved.title);
          if (onNavigateToLibrary) {
            onNavigateToLibrary();
          }
        }}
      />
    </div>
  );
};
