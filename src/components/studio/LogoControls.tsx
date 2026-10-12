import React, { useRef, useState } from 'react';
import type { QRStyleConfig, ErrorCorrectionLevel } from '../../types/qr';
import { Upload, X, AlertTriangle, ShieldCheck } from 'lucide-react';

interface LogoControlsProps {
  style: QRStyleConfig;
  onChange: (updates: Partial<QRStyleConfig>) => void;
}

export const LogoControls: React.FC<LogoControlsProps> = ({ style, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a PNG, JPEG, SVG, or WebP image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Logo file size must be less than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const newEc: ErrorCorrectionLevel =
          style.errorCorrectionLevel === 'L' || style.errorCorrectionLevel === 'M'
            ? 'Q'
            : style.errorCorrectionLevel;

        onChange({
          logoUrl: dataUrl,
          logoSize: style.logoSize || 0.22,
          logoMargin: style.logoMargin || 4,
          errorCorrectionLevel: newEc,
        });
      }
    };
    reader.onerror = () => {
      setError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange({
      logoUrl: undefined,
    });
  };

  const upgradeErrorCorrection = () => {
    onChange({ errorCorrectionLevel: 'H' });
  };

  return (
    <div className="space-y-5">
      {!style.logoUrl ? (
        <div>
          <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-2">
            Center Logo or Icon
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-google-border dark:border-google-dark-border hover:border-google-blue rounded-2xl p-6 text-center cursor-pointer transition-colors bg-gray-50/50 dark:bg-google-dark-surface hover:bg-blue-50/30"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 text-google-blue flex items-center justify-center mx-auto mb-2.5">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-xs font-medium text-google-text dark:text-google-dark-text">
              Click to upload company logo or icon
            </p>
            <p className="text-[11px] text-google-secondary dark:text-google-dark-secondary mt-1">
              Supports PNG, JPG, WebP, SVG (Max 2MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
          {error && (
            <p className="mt-2 text-xs text-google-error flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              {error}
            </p>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-2xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl border border-google-border dark:border-google-dark-border overflow-hidden bg-gray-50 flex items-center justify-center p-1 shadow-2xs">
                <img
                  src={style.logoUrl}
                  alt="QR Logo Preview"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-google-text dark:text-google-dark-text">
                  Logo Active
                </p>
                <p className="text-[11px] text-google-secondary dark:text-google-dark-secondary">
                  Persisted as inline vector/raster data
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemoveLogo}
              className="p-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-red-50 text-google-secondary hover:text-google-error transition-colors"
              title="Remove logo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="font-medium text-google-text dark:text-google-dark-text">
                Logo Scale
              </span>
              <span className="text-google-secondary font-mono">
                {Math.round(style.logoSize * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.4"
              step="0.02"
              value={style.logoSize}
              onChange={(e) => onChange({ logoSize: parseFloat(e.target.value) })}
              className="w-full accent-google-blue h-1.5 bg-gray-200 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="font-medium text-google-text dark:text-google-dark-text">
                Logo Clear Margin
              </span>
              <span className="text-google-secondary font-mono">
                {style.logoMargin}px
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="16"
              step="1"
              value={style.logoMargin}
              onChange={(e) => onChange({ logoMargin: parseInt(e.target.value) })}
              className="w-full accent-google-blue h-1.5 bg-gray-200 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      )}

      {style.logoUrl && (
        <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/20 text-xs text-blue-900 dark:text-blue-200 space-y-2">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-google-blue shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Logo Error Correction Protection</p>
              <p className="mt-0.5 text-[11px] opacity-90 leading-relaxed">
                Logos obscure center QR modules. Current Error Correction is{' '}
                <strong>Level {style.errorCorrectionLevel}</strong>. For highest reliability, Level H (30% redundancy) is recommended.
              </p>
            </div>
          </div>
          {style.errorCorrectionLevel !== 'H' && (
            <button
              type="button"
              onClick={upgradeErrorCorrection}
              className="text-[11px] font-semibold text-google-blue hover:underline block ml-6"
            >
              Upgrade to Level H (High 30%)
            </button>
          )}
        </div>
      )}
    </div>
  );
};
