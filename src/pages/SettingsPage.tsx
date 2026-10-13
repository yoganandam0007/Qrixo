import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storage';
import type { StorageMetadata } from '../types/storage';
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Download,
  Trash2,
  Check,
  AlertTriangle,
  Shield,
} from 'lucide-react';

interface SettingsPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [metadata, setMetadata] = useState<StorageMetadata | null>(null);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);
  const [clearSuccess, setClearSuccess] = useState(false);

  useEffect(() => {
    setMetadata(storageService.getMetadata());
  }, []);

  const handleClearData = () => {
    storageService.clearAll();
    setMetadata(storageService.getMetadata());
    setIsConfirmClearOpen(false);
    setClearSuccess(true);
    setTimeout(() => setClearSuccess(false), 2000);
  };

  const handleExportBackup = () => {
    const backup = storageService.exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrixo-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <div className="pb-6 mb-6 border-b border-google-border dark:border-google-dark-border">
        <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-google-blue" />
          Settings & Preferences
        </h1>
        <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1">
          Manage workspace themes, export defaults, and private local data.
        </p>
      </div>

      <div className="space-y-6">
        {/* Appearance Settings */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-google-text dark:text-google-dark-text mb-4 pb-2 border-b border-google-border dark:border-google-dark-border">
            Appearance
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-google-text dark:text-google-dark-text">
                Interface Color Mode
              </p>
              <p className="text-[11px] text-google-secondary mt-0.5">
                Switch between high-contrast light and dark workspace themes.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-semibold text-google-text dark:text-google-dark-text inline-flex items-center gap-2 transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-google-blue" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Local Storage & Data Privacy */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-google-text dark:text-google-dark-text mb-4 pb-2 border-b border-google-border dark:border-google-dark-border flex items-center justify-between">
            <span>Local Storage & Backup</span>
            <span className="text-xs text-google-secondary font-normal flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-google-success" />
              100% Client-Side Private
            </span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50/50 dark:bg-google-dark-elevated">
              <span className="text-[11px] text-google-secondary block mb-1">
                Saved Codes in Library
              </span>
              <p className="text-xl font-bold text-google-text dark:text-google-dark-text font-mono">
                {metadata?.itemCount || 0}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50/50 dark:bg-google-dark-elevated">
              <span className="text-[11px] text-google-secondary block mb-1">
                Local Quota Consumed
              </span>
              <p className="text-xl font-bold text-google-text dark:text-google-dark-text font-mono">
                {metadata ? (metadata.storageUsedBytes / 1024).toFixed(1) : 0} KB
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover text-xs font-semibold text-google-text dark:text-google-dark-text inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download JSON Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setIsConfirmClearOpen(true)}
              className="px-4 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-xs font-semibold text-google-error inline-flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Local Data</span>
            </button>
          </div>

          {clearSuccess && (
            <p className="mt-3 text-xs text-google-success flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>Local storage cleared successfully.</span>
            </p>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {isConfirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border p-6 max-w-sm w-full shadow-xl">
            <div className="w-10 h-10 rounded-full bg-red-100 text-google-error flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
              Clear All Saved Codes?
            </h3>
            <p className="text-xs text-google-secondary mt-1 leading-relaxed">
              This will remove all saved QR configurations and folders from this browser. This action cannot be undone unless you have a JSON backup.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setIsConfirmClearOpen(false)}
                className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs font-medium text-google-text dark:text-google-dark-text hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearData}
                className="px-4 py-2 rounded-xl bg-google-error text-white text-xs font-medium hover:bg-red-700"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
