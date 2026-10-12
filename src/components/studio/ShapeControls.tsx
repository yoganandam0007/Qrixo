import React from 'react';
import type { QRStyleConfig, DotType, CornerSquareType, CornerDotType } from '../../types/qr';

interface ShapeControlsProps {
  style: QRStyleConfig;
  onChange: (updates: Partial<QRStyleConfig>) => void;
}

export const ShapeControls: React.FC<ShapeControlsProps> = ({ style, onChange }) => {
  const dotOptions: { type: DotType; label: string; desc: string }[] = [
    { type: 'square', label: 'Square', desc: 'Standard industrial precision' },
    { type: 'rounded', label: 'Rounded', desc: 'Smooth, modern pill corners' },
    { type: 'dots', label: 'Circular Dots', desc: 'Organic circular modules' },
    { type: 'classy', label: 'Classy', desc: 'Diamond-angled elegance' },
    { type: 'classy-rounded', label: 'Classy Rounded', desc: 'Curved subtle angles' },
    { type: 'extra-rounded', label: 'Extra Rounded', desc: 'Soft friendly aesthetics' },
  ];

  const cornerSquareOptions: { type: CornerSquareType; label: string }[] = [
    { type: 'square', label: 'Square Frame' },
    { type: 'extra-rounded', label: 'Rounded Frame' },
    { type: 'dot', label: 'Circular Frame' },
  ];

  const cornerDotOptions: { type: CornerDotType; label: string }[] = [
    { type: 'square', label: 'Square Center' },
    { type: 'dot', label: 'Circular Dot' },
  ];

  return (
    <div className="space-y-5">
      {/* Module Pattern (Body Dots) */}
      <div>
        <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
          Body Module Pattern
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {dotOptions.map((opt) => {
            const isSelected = style.dotType === opt.type;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => onChange({ dotType: opt.type })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-google-blue bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-google-blue'
                    : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover'
                }`}
              >
                <p className="text-xs font-semibold text-google-text dark:text-google-dark-text">
                  {opt.label}
                </p>
                <p className="text-[11px] text-google-secondary dark:text-google-dark-secondary mt-0.5">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Eye / Corner Frame Style */}
      <div className="pt-1">
        <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
          Corner Eye Frame (Outer)
        </label>
        <div className="grid grid-cols-3 gap-2">
          {cornerSquareOptions.map((opt) => {
            const isSelected = style.cornerSquareType === opt.type;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => onChange({ cornerSquareType: opt.type })}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isSelected
                    ? 'border-google-blue bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-google-blue font-semibold text-google-blue'
                    : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text text-xs'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Eye / Corner Dot Style */}
      <div className="pt-1">
        <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
          Corner Eye Pupil (Inner)
        </label>
        <div className="grid grid-cols-2 gap-2">
          {cornerDotOptions.map((opt) => {
            const isSelected = style.cornerDotType === opt.type;
            return (
              <button
                key={opt.type}
                type="button"
                onClick={() => onChange({ cornerDotType: opt.type })}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isSelected
                    ? 'border-google-blue bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-google-blue font-semibold text-google-blue'
                    : 'border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text text-xs'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Corner Eye Independent Colors */}
      <div className="pt-2 border-t border-google-border dark:border-google-dark-border">
        <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
          Custom Corner Eye Colors (Optional)
        </label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="block text-[11px] text-google-secondary mb-1">
              Outer Frame Color
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={style.cornerSquareColor || style.foregroundColor}
                onChange={(e) => onChange({ cornerSquareColor: e.target.value })}
                className="w-8 h-8 rounded border p-0.5 cursor-pointer bg-white"
              />
              <button
                type="button"
                onClick={() => onChange({ cornerSquareColor: undefined })}
                className="text-[11px] text-google-secondary hover:text-google-blue underline"
              >
                Match Body
              </button>
            </div>
          </div>

          <div>
            <span className="block text-[11px] text-google-secondary mb-1">
              Inner Pupil Color
            </span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={style.cornerDotColor || style.foregroundColor}
                onChange={(e) => onChange({ cornerDotColor: e.target.value })}
                className="w-8 h-8 rounded border p-0.5 cursor-pointer bg-white"
              />
              <button
                type="button"
                onClick={() => onChange({ cornerDotColor: undefined })}
                className="text-[11px] text-google-secondary hover:text-google-blue underline"
              >
                Match Body
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
