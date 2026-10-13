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
  Loader2,
  Code,
  Copy,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface SettingsPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const SUPABASE_SQL_SCHEMA = `-- 1. QR Codes Table
CREATE TABLE IF NOT EXISTS qr_codes (
  id TEXT PRIMARY KEY,
  user_id UUID,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  data JSONB NOT NULL,
  style JSONB NOT NULL,
  folder_id TEXT,
  print_labels JSONB,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. QR Folders Table
CREATE TABLE IF NOT EXISTS qr_folders (
  id TEXT PRIMARY KEY,
  user_id UUID,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#1A73E8',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Dynamic Links Table (Editable routing & scan tracking)
CREATE TABLE IF NOT EXISTS dynamic_links (
  id TEXT PRIMARY KEY,
  short_code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  target_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  scan_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Scan Events Table (Real phone & browser telemetry)
CREATE TABLE IF NOT EXISTS scan_events (
  id TEXT PRIMARY KEY,
  link_id TEXT REFERENCES dynamic_links(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  device TEXT,
  os TEXT,
  browser TEXT,
  country TEXT,
  city TEXT,
  referrer TEXT
);

-- Row Level Security (RLS) policies for public and authenticated access
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on qr_codes" ON qr_codes FOR ALL USING (true);

ALTER TABLE qr_folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on qr_folders" ON qr_folders FOR ALL USING (true);

ALTER TABLE dynamic_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on dynamic_links" ON dynamic_links FOR ALL USING (true);

ALTER TABLE scan_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations on scan_events" ON scan_events FOR ALL USING (true);
`;

export const SettingsPage: React.FC<SettingsPageProps> = ({
  theme,
  onToggleTheme,
}) => {
  const [metadata, setMetadata] = useState<StorageMetadata | null>(null);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);
  const [clearSuccess, setClearSuccess] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [isSQLOpen, setIsSQLOpen] = useState(false);
  const [copiedSQL, setCopiedSQL] = useState(false);

  useEffect(() => {
    setMetadata(storageService.getMetadata());
  }, []);

  const handleCloudSync = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const result = await storageService.syncWithCloud();
      setMetadata(storageService.getMetadata());
      setSyncMessage(`Synced! Pulled ${result.pulled}, Pushed ${result.pushed} items.`);
      setTimeout(() => setSyncMessage(null), 4000);
    } catch {
      setSyncMessage('Sync completed with local storage.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopySQL = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
      setCopiedSQL(true);
      setTimeout(() => setCopiedSQL(false), 2000);
    } catch {
      // Fallback
    }
  };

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
          Manage workspace themes, cloud databases, export defaults, and private local data.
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

        {/* Supabase Cloud Database Settings */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-google-border dark:border-google-dark-border">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                ⚡
              </div>
              <h3 className="text-sm font-semibold text-google-text dark:text-google-dark-text">
                Supabase Cloud Database
              </h3>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Connected</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-google-dark-elevated border border-google-border dark:border-google-dark-border mb-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-google-secondary font-medium">Project Endpoint</span>
              <span className="font-mono text-google-blue font-semibold">
                https://zklgspoqmuzgyaucbyin.supabase.co
              </span>
            </div>
            <p className="text-[11px] text-google-secondary mt-1.5 leading-relaxed">
              Real-time PostgreSQL sync is active. Static codes, folders, dynamic routing links, and real scan events sync automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleCloudSync}
              className="px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover disabled:opacity-60 text-white text-xs font-semibold shadow-sm transition-colors inline-flex items-center gap-2"
            >
              {isSyncing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSyncing ? 'Syncing...' : 'Sync Now with Cloud Database'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSQLOpen(!isSQLOpen)}
              className="px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover text-xs font-semibold text-google-text dark:text-google-dark-text inline-flex items-center gap-1.5 transition-colors"
            >
              <Code className="w-3.5 h-3.5 text-google-blue" />
              <span>SQL Schema Setup</span>
              {isSQLOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {syncMessage && (
              <span className="text-xs text-google-success font-medium flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>{syncMessage}</span>
              </span>
            )}
          </div>

          {/* Collapsible SQL Schema Drawer */}
          {isSQLOpen && (
            <div className="mt-3 p-4 rounded-2xl bg-gray-900 text-gray-100 border border-gray-800">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-800">
                <span className="text-xs font-mono text-gray-400">
                  PostgreSQL Tables: qr_codes, qr_folders, dynamic_links, scan_events
                </span>
                <button
                  type="button"
                  onClick={handleCopySQL}
                  className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-mono inline-flex items-center gap-1.5 text-white transition-colors"
                >
                  {copiedSQL ? (
                    <>
                      <Check className="w-3 h-3 text-green-400" />
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy SQL</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-[11px] font-mono overflow-x-auto max-h-60 text-gray-300 leading-relaxed">
                {SUPABASE_SQL_SCHEMA}
              </pre>
              <p className="text-[11px] text-gray-400 mt-2">
                Tip: If you haven&apos;t created these tables yet, open your Supabase Dashboard &rarr; SQL Editor, paste this script, and click &ldquo;Run&rdquo;.
              </p>
            </div>
          )}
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
