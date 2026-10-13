import React, { useState } from 'react';
import type { QRConfig } from '../../types/qr';
import { storageService } from '../../services/storage';
import { Bookmark, Check, Folder, Tag, X, AlertTriangle } from 'lucide-react';

interface SaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: QRConfig;
  onSaved: (savedConfig: QRConfig) => void;
}

export const SaveModal: React.FC<SaveModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaved,
}) => {
  const [title, setTitle] = useState(config.title || 'Untitled QR Code');
  const [folderId, setFolderId] = useState(config.folderId || '');
  const [tagInput, setTagInput] = useState((config.tags || []).join(', '));
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const items = storageService.getAll();
  const isExisting = items.some((i) => i.id === config.id);
  const storageLimit = storageService.getStorageLimit();
  const isAtLimit = !isExisting && items.length >= storageLimit;

  const folders = storageService.getFolders();

  const handleSave = () => {
    const parsedTags = tagInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const updatedConfig: QRConfig = {
      ...config,
      title: title.trim() || 'Untitled QR Code',
      folderId: folderId || null,
      tags: parsedTags,
    };

    const saved = storageService.save(updatedConfig);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onSaved(saved);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-google-border dark:border-google-dark-border">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-google-blue" />
            <h3 className="font-semibold text-base text-google-text dark:text-google-dark-text">
              Save to My QR Codes
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-google-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 py-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              QR Code Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Summer Festival Pass"
              className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5 flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5 text-google-secondary" />
              Folder / Workspace
            </label>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            >
              <option value="">No Folder (Root Library)</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-google-secondary" />
              Tags (Comma separated)
            </label>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="e.g. menu, dinner, table"
              className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
          </div>

          {isAtLimit && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Free Plan Storage Limit Reached (10 / 10 Static QRs)</span>
              </div>
              <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                You have reached your Free plan maximum limit of 10 static QR codes in your local library. Upgrade to Pro Studio for unlimited storage, or delete an old QR code from My QR Codes.
              </p>
            </div>
          )}

          {savedSuccess && (
            <div className="p-3 rounded-xl bg-green-50 text-google-success border border-green-200 text-xs flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>Saved to My QR Codes library!</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-gray-50 dark:bg-google-dark-elevated/40 text-[11px] text-google-secondary dark:text-google-dark-secondary">
            Note: In anonymous mode, your QR codes are stored securely in this browser&apos;s local storage.
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-google-border dark:border-google-dark-border">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-medium text-google-text dark:text-google-dark-text transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isAtLimit}
            onClick={handleSave}
            className={`px-5 py-2 rounded-xl text-white text-xs font-medium shadow-sm transition-colors inline-flex items-center gap-1.5 ${
              isAtLimit
                ? 'bg-gray-400 cursor-not-allowed opacity-60'
                : 'bg-google-blue hover:bg-google-blue-hover'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isAtLimit ? 'Limit Reached (10/10)' : 'Save Configuration'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
