import React from 'react';
import type { QRStyleConfig, FrameStyle } from '../../types/qr';
import { Type, Check } from 'lucide-react';

interface FrameControlsProps {
  style: QRStyleConfig;
  onChange: (updates: Partial<QRStyleConfig>) => void;
}

export const FrameControls: React.FC<FrameControlsProps> = ({
  style,
  onChange,
}) => {
  const currentFrameStyle: FrameStyle = style.frameStyle || 'none';
  const currentText = style.frameText !== undefined ? style.frameText : 'SCAN ME';
  const currentColor = style.frameColor || style.foregroundColor || '#1A73E8';
  const currentTextColor = style.frameTextColor || '#FFFFFF';

  const frameOptions: {
    id: FrameStyle;
    name: string;
    desc: string;
  }[] = [
    { id: 'none', name: 'No Frame', desc: 'Standard borderless QR code' },
    { id: 'bottom-banner', name: 'Bottom Banner', desc: 'Bold banner bar beneath code' },
    { id: 'pill-badge', name: 'Pill Badge', desc: 'Rounded pill button below code' },
    { id: 'top-banner', name: 'Top Header', desc: 'Header banner bar above code' },
    { id: 'polaroid', name: 'Polaroid Card', desc: 'Thick photo-card style border' },
    { id: 'outline-tag', name: 'Outline Frame', desc: 'Clean border with tagged badge' },
  ];

  const quickCtaPhrases = [
    'SCAN ME',
    'VIEW MENU',
    'CONNECT WI-FI',
    'PAY HERE',
    'VISIT WEBSITE',
    'SAVE CONTACT',
  ];

  const frameColors = [
    '#1A73E8', // Google Blue
    '#202124', // Modern Black
    '#0D652D', // Emerald Green
    '#E37400', // Warm Amber
    '#C5221F', // Crimson Red
    '#681DA8', // Royal Purple
    '#E91E63', // Vibrant Pink
    '#0097A7', // Cyan Teal
  ];

  return (
    <div className="space-y-6">
      {/* 1. Frame Style Selector */}
      <div>
        <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2.5">
          Choose Call-To-Action Frame Style
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {frameOptions.map((opt) => {
            const isSelected = currentFrameStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ frameStyle: opt.id })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-google-blue bg-blue-50/60 dark:bg-blue-950/40 ring-1 ring-google-blue'
                    : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-google-text dark:text-google-dark-text">
                    {opt.name}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-google-blue" />}
                </div>
                <p className="text-[10px] text-google-secondary leading-tight">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {currentFrameStyle !== 'none' && (
        <div className="space-y-5 pt-4 border-t border-google-border dark:border-google-dark-border animate-in fade-in duration-200">
          {/* 2. Banner Text Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-google-text dark:text-google-dark-text flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-google-blue" />
                <span>Call-To-Action Text</span>
              </label>
              <span className="text-[10px] text-google-secondary">
                {currentText.length}/35 characters
              </span>
            </div>
            <input
              type="text"
              maxLength={35}
              value={currentText}
              onChange={(e) => onChange({ frameText: e.target.value })}
              placeholder="e.g. SCAN ME"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-xs font-bold uppercase tracking-wider focus:outline-none focus:border-google-blue focus:ring-1 focus:ring-google-blue"
            />

            {/* Quick Suggestions Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {quickCtaPhrases.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => onChange({ frameText: phrase })}
                  className={`text-[10px] px-2.5 py-1 rounded-lg border transition-colors ${
                    currentText === phrase
                      ? 'bg-blue-100 text-google-blue border-blue-200 dark:bg-blue-900/40 dark:border-blue-800'
                      : 'bg-gray-50 dark:bg-google-dark-elevated text-google-secondary border-google-border hover:bg-gray-100'
                  }`}
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Frame Accent Color */}
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
              Frame Accent Color
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {frameColors.map((color) => {
                const isSelected = currentColor.toLowerCase() === color.toLowerCase();
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => onChange({ frameColor: color })}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      isSelected
                        ? 'scale-110 border-white ring-2 ring-google-blue'
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                );
              })}

              {/* Custom Hex Color Picker */}
              <div className="flex items-center gap-1.5 ml-2">
                <input
                  type="color"
                  value={currentColor}
                  onChange={(e) => onChange({ frameColor: e.target.value })}
                  className="w-7 h-7 rounded-lg cursor-pointer border border-google-border"
                />
                <span className="text-[11px] font-mono text-google-secondary">
                  {currentColor}
                </span>
              </div>
            </div>
          </div>

          {/* 4. Text Color Toggle */}
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
              Banner Text Color
            </label>
            <div className="flex items-center gap-2">
              {[
                { label: 'White Text', value: '#FFFFFF', bg: '#202124' },
                { label: 'Dark Text', value: '#202124', bg: '#F8FAFD' },
              ].map((tc) => (
                <button
                  key={tc.value}
                  type="button"
                  onClick={() => onChange({ frameTextColor: tc.value })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors flex items-center gap-2 ${
                    currentTextColor === tc.value
                      ? 'border-google-blue bg-blue-50 text-google-blue font-semibold dark:bg-blue-950/40'
                      : 'border-google-border text-google-secondary hover:bg-google-hover'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border"
                    style={{ backgroundColor: tc.value }}
                  />
                  <span>{tc.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
