import React from 'react';
import type { QRStyleConfig, ErrorCorrectionLevel } from '../../types/qr';

interface SizeControlsProps {
  style: QRStyleConfig;
  printLabels?: {
    title?: string;
    caption?: string;
  };
  onChange: (updates: Partial<QRStyleConfig>) => void;
  onUpdateLabels?: (labels: { title?: string; caption?: string }) => void;
}

export const SizeControls: React.FC<SizeControlsProps> = ({
  style,
  printLabels,
  onChange,
  onUpdateLabels,
}) => {
  const ecLevels: { level: ErrorCorrectionLevel; name: string; recovery: string; desc: string }[] = [
    { level: 'L', name: 'Low', recovery: '7%', desc: 'Lightest data density, good for low-contrast clean screens' },
    { level: 'M', name: 'Medium', recovery: '15%', desc: 'Default standard balance for most websites & URLs' },
    { level: 'Q', name: 'Quartile', recovery: '25%', desc: 'High resilience, recommended when adding medium logos' },
    { level: 'H', name: 'High', recovery: '30%', desc: 'Maximum durability against scratches, marks, & large logos' },
  ];

  const sizePresets = [256, 512, 1024, 2048];

  return (
    <div className="space-y-5">
      {/* Export Size Presets */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-semibold text-google-text dark:text-google-dark-text">
            Export Dimensions
          </label>
          <span className="text-[11px] text-google-secondary font-mono">
            {style.size} x {style.size} px
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {sizePresets.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onChange({ size })}
              className={`py-2 rounded-xl border text-xs font-medium transition-all ${
                style.size === size
                  ? 'border-google-blue bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-google-blue text-google-blue font-semibold'
                  : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text'
              }`}
            >
              {size}px
            </button>
          ))}
        </div>
      </div>

      {/* Margin / Quiet Zone Slider */}
      <div>
        <div className="flex justify-between items-center mb-1 text-xs">
          <span className="font-semibold text-google-text dark:text-google-dark-text">
            Quiet Zone (Margin)
          </span>
          <span className="text-google-secondary font-mono">{style.margin}px</span>
        </div>
        <input
          type="range"
          min="0"
          max="40"
          step="2"
          value={style.margin}
          onChange={(e) => onChange({ margin: parseInt(e.target.value) })}
          className="w-full accent-google-blue h-1.5 bg-gray-200 rounded-lg cursor-pointer"
        />
        <p className="text-[11px] text-google-secondary mt-1">
          A 4-module quiet zone ensures standard camera sensors isolate the code from background noise.
        </p>
      </div>

      {/* Error Correction Level */}
      <div className="pt-1">
        <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
          Error Correction Level
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ecLevels.map((item) => {
            const isSelected = style.errorCorrectionLevel === item.level;
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => onChange({ errorCorrectionLevel: item.level })}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-google-blue bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-google-blue'
                    : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-xs text-google-text dark:text-google-dark-text">
                    Level {item.level}
                  </span>
                  <span className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-google-secondary font-mono">
                    {item.recovery}
                  </span>
                </div>
                <p className="text-[10px] text-google-secondary mt-1 line-clamp-2">
                  {item.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Print / Frame Labels */}
      {onUpdateLabels && (
        <div className="pt-2 border-t border-google-border dark:border-google-dark-border space-y-3">
          <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text">
            Optional Print Display Banner (Not Encoded into QR)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                placeholder="Title (e.g. Scan for Menu)"
                value={printLabels?.title || ''}
                onChange={(e) =>
                  onUpdateLabels({
                    ...printLabels,
                    title: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Caption (e.g. Point your camera)"
                value={printLabels?.caption || ''}
                onChange={(e) =>
                  onUpdateLabels({
                    ...printLabels,
                    caption: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
