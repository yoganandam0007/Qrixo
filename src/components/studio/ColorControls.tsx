import React from 'react';
import type { QRStyleConfig } from '../../types/qr';
import { PRESET_COLOR_PALETTES, COMMON_SWATCHES } from '../../data/colors';
import { calculateContrastRatio } from '../../utils/contrast';
import { AlertTriangle, Palette, RotateCcw } from 'lucide-react';

interface ColorControlsProps {
  style: QRStyleConfig;
  onChange: (updates: Partial<QRStyleConfig>) => void;
}

export const ColorControls: React.FC<ColorControlsProps> = ({ style, onChange }) => {
  const contrast = calculateContrastRatio(
    style.foregroundColor,
    style.transparentBackground ? '#FFFFFF' : style.backgroundColor
  );

  const resetColors = () => {
    onChange({
      foregroundColor: '#000000',
      backgroundColor: '#FFFFFF',
      transparentBackground: false,
      cornerSquareColor: undefined,
      cornerDotColor: undefined,
    });
  };

  return (
    <div className="space-y-5">
      {/* Contrast Warning Banner if Low */}
      {contrast.ratio < 3.0 && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-start gap-2.5 text-xs text-red-800 dark:text-red-200">
          <AlertTriangle className="w-4 h-4 text-google-error shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Poor Color Contrast ({contrast.ratio}:1)</p>
            <p className="mt-0.5 opacity-90">
              Low contrast can cause phone cameras to fail scanning. Consider choosing a darker foreground or lighter background.
            </p>
          </div>
        </div>
      )}

      {/* Preset Palettes */}
      <div>
        <div className="flex justify-between items-center mb-2.5">
          <label className="text-xs font-semibold text-google-text dark:text-google-dark-text flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-google-blue" />
            Curated Color Palettes
          </label>
          <button
            type="button"
            onClick={resetColors}
            className="text-[11px] text-google-secondary hover:text-google-blue dark:text-google-dark-secondary inline-flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Colors
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {PRESET_COLOR_PALETTES.map((p) => {
            const isSelected =
              style.foregroundColor.toLowerCase() === p.fg.toLowerCase() &&
              style.backgroundColor.toLowerCase() === p.bg.toLowerCase() &&
              !style.transparentBackground;

            return (
              <button
                key={p.name}
                type="button"
                onClick={() =>
                  onChange({
                    foregroundColor: p.fg,
                    backgroundColor: p.bg,
                    transparentBackground: false,
                    cornerSquareColor: undefined,
                    cornerDotColor: undefined,
                  })
                }
                className={`p-2 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                  isSelected
                    ? 'border-google-blue ring-1 ring-google-blue bg-blue-50/40 dark:bg-blue-950/20'
                    : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover'
                }`}
                title={p.name}
              >
                <div className="flex items-center gap-1">
                  <span
                    className="w-4 h-4 rounded-full border border-black/10 shadow-sm"
                    style={{ backgroundColor: p.fg }}
                  />
                  <span
                    className="w-4 h-4 rounded-full border border-black/10 shadow-sm"
                    style={{ backgroundColor: p.bg }}
                  />
                </div>
                <span className="text-[11px] font-medium text-google-text dark:text-google-dark-text truncate">
                  {p.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Foreground & Background Pickers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        {/* Foreground */}
        <div>
          <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
            Foreground (QR Modules)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={style.foregroundColor}
              onChange={(e) => onChange({ foregroundColor: e.target.value })}
              className="w-10 h-10 p-0.5 rounded-lg border border-google-border dark:border-google-dark-border cursor-pointer bg-white"
            />
            <input
              type="text"
              value={style.foregroundColor}
              onChange={(e) => onChange({ foregroundColor: e.target.value })}
              className="flex-1 px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs font-mono uppercase focus:outline-none focus:border-google-blue"
            />
          </div>
        </div>

        {/* Background */}
        <div>
          <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
            Background Surface
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              disabled={style.transparentBackground}
              value={style.backgroundColor}
              onChange={(e) => onChange({ backgroundColor: e.target.value })}
              className={`w-10 h-10 p-0.5 rounded-lg border border-google-border dark:border-google-dark-border cursor-pointer bg-white ${
                style.transparentBackground ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            />
            <input
              type="text"
              disabled={style.transparentBackground}
              value={style.backgroundColor}
              onChange={(e) => onChange({ backgroundColor: e.target.value })}
              className={`flex-1 px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs font-mono uppercase focus:outline-none focus:border-google-blue ${
                style.transparentBackground ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            />
          </div>
        </div>
      </div>

      {/* Transparent Background Toggle */}
      <div className="p-3 rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50/50 dark:bg-google-dark-elevated/40 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-google-text dark:text-google-dark-text">
            Transparent Background
          </p>
          <p className="text-[11px] text-google-secondary dark:text-google-dark-secondary">
            Exports with alpha channel (PNG & SVG). Ideal for dark poster placement.
          </p>
        </div>
        <input
          type="checkbox"
          checked={style.transparentBackground}
          onChange={(e) => onChange({ transparentBackground: e.target.checked })}
          className="w-4 h-4 rounded text-google-blue border-google-border cursor-pointer"
        />
      </div>

      {/* Quick Swatches Bar */}
      <div>
        <label className="block text-[11px] font-semibold text-google-secondary dark:text-google-dark-secondary mb-1.5">
          Quick Swatches
        </label>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_SWATCHES.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange({ foregroundColor: hex })}
              className="w-6 h-6 rounded-md border border-black/15 shadow-2xs hover:scale-110 transition-transform"
              style={{ backgroundColor: hex }}
              title={hex}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
